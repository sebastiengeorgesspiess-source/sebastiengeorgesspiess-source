// Native WebGL2 renderer. Raw integer images and fixed-index VTK triangle strips.
const vsQuad=`#version 300 es
out vec2 uv;
void main(){
 vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=v;gl_Position=vec4(v*2.-1.,0.,1.);
}`;
const fsPlate=`#version 300 es
precision highp float;
precision highp usampler2D;
in vec2 uv;out vec4 outColor;
uniform vec2 center,frame;
uniform float width,zoom,split,img,stars,brightness;
uniform vec2 rate,pan;
uniform usampler2D nowTex,refTex;
float hash(vec2 q){
 vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
vec3 palette(float t){
 vec3 a=vec3(.009,.018,.04);
 a=mix(a,vec3(.045,.090,.205),smoothstep(.025,.225,t));
 a=mix(a,vec3(.095,.306,.595),smoothstep(.14,.555,t));
 a=mix(a,vec3(.33,.856,.945),smoothstep(.415,.745,t));
 a=mix(a,vec3(.965,.925,.762),smoothstep(.66,.92,t));
 a=mix(a,vec3(1.,.627,.293),smoothstep(.89,1.23,t));
 a=mix(a,vec3(1.,.978,.92),smoothstep(1.15,1.61,t));return a;
}
float counts(highp usampler2D src,vec2 p){
 ivec2 i=ivec2(p);
 // Small separable 3x3 kernel for display only. Readout always uses the original data.
 uvec3 a=uvec3(0);
 for(int y=-1;y<=1;y++){
  ivec2 q=i+ivec2(0,y);
  a+=uvec3(texelFetch(src,q-ivec2(1,0),0).r,texelFetch(src,q,0).r,texelFetch(src,q+ivec2(1,0),0).r)*(y==0?2u:1u);
 }
 return dot(vec3(a),vec3(1.,2.,1.))/16.;
}
void main(){
 vec2 p=(uv-center)*frame/width;
 float d=length(p), h=hash(floor(uv*frame));
 vec3 c=vec3(.012,.022,.044)+vec3(.022,.043,.077)*exp(-3.2*d*d);
 if(img<.5){
  vec2 v=uv*frame/9.;float m=hash(floor(v));
  c+=vec3(.84,.95,1.)*smoothstep(.949,1.,m)*.51*exp(-80.*dot(fract(v)-.5,fract(v)-.5))*stars;
 }else{
  vec2 st=p/zoom+.5+pan;
  if(max(abs(p.x),abs(p.y))<.5&&max(abs(st.x-.5),abs(st.y-.5))<.497){
   bool prev=p.x+.5<split;
   float q=prev?counts(refTex,st*880.)*rate.y:counts(nowTex,st*880.)*rate.x;
   float x=asinh(q*brightness*.116)/4.14;
   c=mix(c,palette(x),1.-smoothstep(.453,.50,max(abs(st.x-.5),abs(st.y-.5))));
   if(split>=0.&&abs(p.x+.5-split)*width<.8)c=vec3(.96,.804,.554);
  }
 }
 outColor=vec4(c+(h-.5)*.012,1.);
}`;
const vsShell=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
uniform vec2 center,frame,ang;
uniform float width,zoom,eye;
out vec3 v,n,o;
vec3 rot(vec3 p){
 vec2 a=sin(ang),b=cos(ang);
 p.xz=mat2(b.x,-a.x,a.x,b.x)*p.xz;
 p.yz=mat2(b.y,a.y,-a.y,b.y)*p.yz;return p;
}
void main(){
 o=point/256.;
 v=rot(o);n=rot(normal);
 // Parallel stereo at 2.4 virtual metres. Off-axis convergence on the plane through the centre.
 float z=1.-v.z/237.;
 vec2 xy=v.xy/127.;xy.x-=eye*(1.-z)*237./(2.4*127.);
 gl_Position=vec4((center*2.-1.)*z+xy*width*2.*zoom/frame,-v.z*.002,z);
}`;
const fsShell=`#version 300 es
precision highp float;
in vec3 v,n,o;out vec4 outColor;
uniform vec3 pigment;
uniform float cut,alpha;
void main(){
 if(v.z>cut)discard;
 vec3 norm=normalize(n);
 vec3 w=normalize(vec3(-v.xy,237.-v.z));
 float front=dot(norm,w);
 float rim=pow(max(0.,1.-abs(front)),2.);
 float sun=max(.0,dot(norm,vec3(-.58,.72,.38)));
 float metal=pow(max(0.,dot(norm,normalize(w+vec3(-.58,.72,.38)))),17.);
 float edge=1.-smoothstep(0.,.42,cut-v.z);
 float grain=.91+.09*sin(10.*o.x+3.*sin(14.*o.y)+2.*o.z);
 vec3 c=pigment*(.25+.34*sun+rim*.78)*grain+.31*vec3(.9,.94,1.)*metal;
 c+=.095*rim+vec3(.99,.82,.5)*edge*.9;
 float d=clamp(.92+.008*v.z,.42,1.48);
 outColor=vec4(c*d*alpha*(front<0.?.21:.85),1.);
}`;
export function create(canvas){
 const g=canvas.getContext('webgl2',{antialias:true,depth:false,alpha:false,powerPreference:'low-power',stencil:false});
 if(!g)throw Error('WebGL 2');
 function program(v,f){
  let p=g.createProgram();
  for(const [type,source] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){
   let s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);
   if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
   g.attachShader(p,s);g.deleteShader(s)
  }
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
  let l={};for(let j=0;j<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);j++){
   const n=g.getActiveUniform(p,j).name;l[n]=g.getUniformLocation(p,n);
  }
  return {p,l}
 }
 const bg=program(vsQuad,fsPlate),shell=program(vsShell,fsShell);
 const empty=g.createVertexArray();
 const buffers=[],tex=[];
 function texture(j,arr,size){
  g.activeTexture(g.TEXTURE0+j);
  tex[j]??=g.createTexture();
  g.bindTexture(g.TEXTURE_2D,tex[j]);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);
  g.texImage2D(g.TEXTURE_2D,0,g.R16UI,size,size,0,g.RED_INTEGER,g.UNSIGNED_SHORT,arr)
 }
 texture(0,new Uint16Array(4),2);texture(1,new Uint16Array(4),2);
 function upload(data,parts){
  for(const item of parts){
   const vao=g.createVertexArray();g.bindVertexArray(vao);
   const vbo=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vbo);
   g.bufferData(g.ARRAY_BUFFER,new Uint8Array(data,item.offset,item.vertices*10),g.STATIC_DRAW);
   g.vertexAttribPointer(0,3,g.SHORT,false,10,0);g.enableVertexAttribArray(0);
   g.vertexAttribPointer(1,3,g.BYTE,true,10,6);g.enableVertexAttribArray(1);
   const ibo=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ibo);
   g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(data,item.offset+10*item.vertices,item.indices),g.STATIC_DRAW);
   buffers.push({vao,count:item.indices,key:item.key});
  }
  g.bindVertexArray(null)
 }
 function draw(s,rect,style){
  let eyes=s.mode>1?2:1,w=canvas.width/eyes,h=canvas.height;
  let unit=rect.width*h;
  function use(mat){
   let l=mat.l;g.useProgram(mat.p);
   g.uniform2f(l.frame,h*rect.ratio,h);g.uniform2f(l.center,rect.x,rect.y);
   g.uniform1f(l.width,unit);g.uniform1f(l.zoom,s.zoom);
   return l
  }
  for(let j=0;j<eyes;j++){
   g.viewport(w*j,0,w,h);g.enable(g.SCISSOR_TEST);g.scissor(w*j,0,w,h);
   g.disable(g.BLEND);g.bindVertexArray(empty);
   let u=use(bg);g.uniform1f(u.img,s.sky&&s.ready?1:0);g.uniform1f(u.split,s.split?s.line:-1);
   g.uniform1i(u.nowTex,0);g.uniform1i(u.refTex,1);g.uniform2f(u.rate,s.norm,s.start);g.uniform2f(u.pan,s.panX,s.panY);
   g.uniform1f(u.stars,s.sky?.07:.67);g.uniform1f(u.brightness,s.gain);
   g.drawArrays(g.TRIANGLES,0,3);
   if(s.sky)continue;
   g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_COLOR);
   u=use(shell);g.uniform2f(u.ang,s.theta,s.pitch);
   g.uniform1f(u.cut,68-s.cut*1.18);g.uniform1f(u.eye,eyes===1?0:(j-.5)*s.mm/1000);
   for(const b of buffers){
    let [k,rgb,opacity]=style[b.key];
    if(!s.live.has(k))continue;
    g.uniform3fv(u.pigment,rgb);g.uniform1f(u.alpha,opacity);
    g.bindVertexArray(b.vao);g.drawElements(g.TRIANGLE_STRIP,b.count,g.UNSIGNED_SHORT,0)
   }
  }
  g.disable(g.SCISSOR_TEST);g.bindVertexArray(null)
 }
 return {draw,texture,upload}
}