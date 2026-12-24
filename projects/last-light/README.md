# Last Light · X-Ray Observatory

[Supernova illustration](https://sebastienspiess.ch/letztes-licht/?lang=en) · [Cassiopeia A in 3D](https://sebastienspiess.ch/letztes-licht/xray.html?lang=en) · [Chandra time series](https://sebastienspiess.ch/letztes-licht/xray.html?lang=en&view=images)

The opening flight is an artistic interpretation. Open **X-Ray Observatory** for two ways to explore Cassiopeia A. Rotate the reconstruction and slice through the ejecta, or compare individual X-ray observations with the earliest exposure. Press **2** for Half-SBS on a compatible display such as XREAL One Pro, **3** for Full-SBS and **1** or **Esc** for mono. The stereo cameras apply to the model. Both eyes see the same flat X-ray exposure.

## Run locally

Use Python 3.10+ from this directory. The public source snapshot includes the manifest. The first command downloads any missing prepared files (about 9 MB) and verifies the exact file sizes, SHA-256 digests, pixel totals and mesh offsets. Run it without the flag for an offline check when all files are present.

```sh
python verify.py --download
python -m http.server 8080 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8080/xray.html?lang=en) in a WebGL 2 browser. Change `en` to `de` for German. All rendering runs on the device. No account or build step is required.

## Reading the data

The nine ACIS images cover selected dates from 2000 to 2019. The [manifest](casa/observations.json) lists the Chandra archive URLs, observation IDs, dates, exposures, original digests and crop coordinates. The square crops span 880 pixels at 0.492 arcseconds per pixel. The integer count at a pixel is preserved. The screen uses contrast stretching, smoothing and normalisation. Exposure lengths differ, so the display cannot establish an absolute change in X-ray flux. The observations are unevenly spaced in time.

The [3D reconstruction](https://chandra.harvard.edu/photo/2009/casa2/) combines X-ray, infrared and optical observations. Depth depends on velocities and assumptions about expansion. This independent model is not tied to any one image date. The seven [VTK layers](https://chandra.harvard.edu/resources/illustrations/3d_files.html) retain the triangle strips with quantised coordinates. Colours distinguish structures. Field stars are decorative.

## Credits

This work uses data obtained from the [Chandra Data Archive](https://cxc.harvard.edu/cda/) (NASA/CXC/SAO). Model credit goes to NASA/CXC/MIT/T. DeLaney et al. with Chandra, Spitzer, NOAO and MDM observations. See [Chandra credits and usage](https://chandra.harvard.edu/photo/image_use.html). Third-party materials retain their original terms.
