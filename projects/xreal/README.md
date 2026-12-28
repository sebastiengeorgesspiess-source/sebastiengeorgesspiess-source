# XREAL One Pro · Interactive 3D collection

[English](https://sebastienspiess.ch/xreal/) · [Deutsch](https://sebastienspiess.ch/de/xreal/) · [Stereo setup](https://sebastienspiess.ch/xreal/#setup)

[Start the tour in English](https://sebastienspiess.ch/xreal/tour/?lang=en) · [Rundlauf auf Deutsch](https://sebastienspiess.ch/xreal/tour/?lang=de)

The tour opens 22 browser scenes in Half-SBS, one at a time. Swipe horizontally or press ← and → to move at your own pace. Page Up, Page Down and the previous or next track keys on a compatible remote also work. Tap for controls, press `1` for mono or `2` for Half-SBS. The two Beam Pro projects are listed separately.

## Source and scope

The bilingual directory, artwork, short previews and [tour player](web/xreal/tour/index.html) are included. [The file manifest](tour-files.json) records SHA-256 digests for both the included files and the separately hosted scene templates, models, textures and scripts. Several scenes share a template. The player needs these dependencies served on the same origin at the indicated paths. The local preview opens the hosted tour so that each scene has its assets.

## Preview

Run these commands from this directory with Python 3.10 or later.

```sh
python3 verify.py
python3 preview.py
```

Open the [English preview](http://127.0.0.1:8080/xreal/) or [German preview](http://127.0.0.1:8080/de/xreal/). Use `--port 8081` if port 8080 is busy. There are no package installs or credentials to configure.

The preview serves the directory, artwork and language switch locally. Links to the tour, individual experiments, the Android project gallery and other site pages open their published versions and require internet access. The directory itself requests no camera access. It includes no Android binaries, raw medical records or private infrastructure files.

## What to check

- Switch from the grid to the list, filter by topic and change languages. The language switch preserves the view and topic.
- Open [High Water](https://sebastienspiess.ch/hochwasser/?lang=en) for a scene with mono and Half-SBS. Other entries also offer Full-SBS. Match the display to the selected format and press `1` to return to mono.
- In the [X-Ray Observatory](https://sebastienspiess.ch/letztes-licht/xray.html?lang=en), the reconstructed shell is stereoscopic. The Chandra images are two-dimensional. See [data and methods](../last-light/).
- The browser research tools open with synthetic examples. The ORBIT Spatial Lab preview uses a public 3D Slicer CTChest sample. See [sources and limitations](https://sebastienspiess.ch/orbit-spatial-lab/?lang=en).

The glasses in the cover artwork are an illustration. Scene previews come from the individual applications. Cassiopeia A reconstruction by NASA/CXC/MIT/T. DeLaney et al., with Chandra, Spitzer, NOAO and MDM data. [Model credits](https://chandra.harvard.edu/photo/2009/casa2/). Rights and credits for the underlying datasets and media remain with their respective providers.
