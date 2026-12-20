# ORBIT – Living Earth

[Open the live project](https://sebastienspiess.ch/orbit/) · Source snapshot of 20 December 2026

Select a layer on the live globe, rotate the view and compare observations with the population surface. A thermal detection can have several causes. The map cannot establish a fire or the number of people affected.

This snapshot covers the globe renderer, layer controls and page layout. The live service supplies the observations, geographic assets, population grid, volcano catalogue and satellite library. Those files are omitted. Follow the attributions in the live layer controls for reuse conditions.

## Verification

From this folder run `node --test snapshot.test.cjs` with Node.js 20 or later. The checks use local files only. Use the live link for the complete application. The snapshot depends on shared site components and is not a standalone deployment.
