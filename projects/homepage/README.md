# From Basel to the globe

[Play the film](https://sebastienspiess.ch/?film=preview) · [Explore the homepage](https://sebastienspiess.ch/?film=0) · [Deutsche Startseite](https://sebastienspiess.ch/de/?film=0)

This snapshot contains both language versions and the browser code for the transition from the Rhine tram scene to four interactive charts. Select a chart to see the dates behind the numbers and open the corresponding project. Use the project selector to explore other work in that area. You can skip the film, pause the globe and navigate the charts with the keyboard.

| Area | What the chart shows | Explore |
| --- | --- | --- |
| Events and networks | Earthquakes during the 24 hours ending at the displayed time | [Living Earth](https://sebastienspiess.ch/orbit/?lang=en) |
| Climate, energy and AI | Swiss grid load in megawatts, with the latest available reading highlighted | [Power & Energy](https://sebastienspiess.ch/energy/) |
| Places in focus | Trees recorded in the Riehen tree register | [Riehen local atlas](https://sebastienspiess.ch/regions/riehen/?lang=en) |
| Research and experiments | Number of sources by category in Research Compass | [Research Compass](https://sebastienspiess.ch/recherche/) |

## Find a project

[Browse in English](https://sebastienspiess.ch/projects/) · [Auf Deutsch](https://sebastienspiess.ch/de/projekte/) · [Experiments](https://sebastienspiess.ch/projects/#experiments)

Start with six picks or choose one of the four subjects around the globe. Try searching for a place or a question. Press Escape to clear your search. The language switch keeps the current topic. Without JavaScript, each directory still links to all 80 entries.

The [English directory](web/projects/index.html) and [German directory](web/de/projekte/index.html) carry the same catalogue. The illustrations in [project-nav](web/assets/project-nav/) are part of this snapshot.

## Reading the data

The film and the four charts share a [public snapshot](https://sebastienspiess.ch/data/intro-metrics.json). Each reading has its own date. The time of the last check is separate. A check may retain an older value, so the four dates can differ. The browser validates the response before replacing the built-in, dated fallback. Times are displayed in Zurich time.

## Inspect the source

Start with [English](web/index.html) or [German](web/de/index.html). In [the assets directory](web/assets/), the five files beginning with `tram-` handle playback, readings, detail panels, the globe and layout. The browser selects the framing for portrait or landscape separately from the Android playback profile.

Run `python3 verify.py` here with Python 3.10 or later to check the source and fallback data offline. The manifest lists file hashes for the release of 31 December 2026. This repository contains the HTML, JavaScript and stylesheets. Videos, the soundtrack, photographs, screenshots and typefaces remain on the website. Use the links above for the complete experience and the film’s source credits.
