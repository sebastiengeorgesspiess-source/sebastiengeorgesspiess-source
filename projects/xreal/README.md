# XREAL One Pro · Interactive 3D collection

[English](https://sebastienspiess.ch/xreal/) · [Deutsch](https://sebastienspiess.ch/de/xreal/) · [Stereo setup](https://sebastienspiess.ch/xreal/#setup)

This independent directory presents twelve browser views and two Beam Pro projects. The HTML, CSS, JavaScript and preview images match the published directory. Spectra Studio and Forest open separate views of one application. Last Light and the X-Ray Observatory have different entry points.

## Preview

Run these commands from this directory with Python 3.10 or later.

```sh
python3 verify.py
python3 preview.py
```

Open the [English preview](http://127.0.0.1:8080/xreal/) or [German preview](http://127.0.0.1:8080/de/xreal/). Use `--port 8081` if port 8080 is busy. There are no package installs or credentials to configure.

The preview serves the directory, artwork and language switch locally. Links to individual experiments, the Android project gallery and other site pages open their published versions and require internet access. The directory starts no 3D engine and requests no camera access. It includes no Android binaries, raw medical records or private infrastructure files.

## What to check

- Switch from the grid to the list, filter by topic and change languages. The language switch preserves the view and topic.
- Open [High Water](https://sebastienspiess.ch/hochwasser/?lang=en) for a scene with mono and Half-SBS. Other entries also offer Full-SBS. Match the display to the selected format and press `1` to return to mono.
- In the [X-Ray Observatory](https://sebastienspiess.ch/letztes-licht/xray.html?lang=en), the reconstructed shell is stereoscopic. The Chandra images are two-dimensional. See [data and methods](../last-light/).
- The browser research tools open with synthetic examples. The ORBIT Spatial Lab preview uses a public 3D Slicer CTChest sample. See [sources and limitations](https://sebastienspiess.ch/orbit-spatial-lab/?lang=en).

The glasses in the cover artwork are an illustration. Scene previews come from the individual applications. Cassiopeia A reconstruction by NASA/CXC/MIT/T. DeLaney et al., with Chandra, Spitzer, NOAO and MDM data. [Model credits](https://chandra.harvard.edu/photo/2009/casa2/). Rights and credits for the underlying datasets and media remain with their respective providers.
