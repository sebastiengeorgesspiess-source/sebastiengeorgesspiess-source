"""Serve the bilingual collection on loopback. Other projects stay on the public site."""
import argparse
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = (Path(__file__).resolve().parent / "web").resolve()
HOME = "https://sebastienspiess.ch"
TYPES = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".js": "text/javascript; charset=utf-8", ".webp": "image/webp", ".jpg": "image/jpeg", ".mp4": "video/mp4"}


class Preview(BaseHTTPRequestHandler):
    def do_HEAD(self):
        self.serve(False)

    def do_GET(self):
        self.serve(True)

    def serve(self, send_body):
        path = urlsplit(self.path).path
        if path in ("/", "/xreal", "/de/xreal"):
            self.send_response(302)
            self.send_header("Location", "/xreal/" if path == "/" else path + "/")
            self.end_headers()
            return
        if path in ("/xreal/tour", "/xreal/tour/", "/xreal/tour/index.html"):
            lang = "de" if "lang=de" in urlsplit(self.path).query.split("&") else "en"
            self.send_response(302)
            self.send_header("Location", HOME + "/xreal/tour/?lang=" + lang)
            self.end_headers()
            return
        if path.endswith("/"):
            path += "index.html"
        file = (ROOT / path.lstrip("/")).resolve()
        if ROOT not in file.parents or file.suffix not in TYPES or not file.is_file():
            self.send_error(404)
            return
        body = file.read_bytes()
        if file.suffix == ".html":
            html = re.sub(r'href="/(?!xreal/|de/xreal/|assets/)', 'href="' + HOME + '/',
                          body.decode("utf-8"))
            body = html.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", TYPES[file.suffix])
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if send_body:
            self.wfile.write(body)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Preview) as server:
        print(f"Open http://127.0.0.1:{server.server_port}/xreal/", flush=True)
        server.serve_forever()
