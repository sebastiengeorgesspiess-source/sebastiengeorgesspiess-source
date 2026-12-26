# Riehen local atlas Â· Ortsatlas Riehen

[Deutsch](https://sebastienspiess.ch/regions/riehen/?lang=de#outlook) Â· [English](https://sebastienspiess.ch/regions/riehen/?lang=en#outlook) Â· [Niederholz in 2021](https://sebastienspiess.ch/regions/riehen/?lang=en&atlas=trees&ort=niederholz&jahr=2021#outlook) Â· [Riehen 2200](https://sebastienspiess.ch/riehen-2200/?lang=en)

An independent atlas by Sebastien Spiess. Compare Riehen in 1946 with more recent aerial imagery, inspect tree cover, heat and vegetation, follow the Wiese river and explore terrain in 3D. Select a headline number to open its time series or map. The fact sheet is designed for printing on one A4 page.

## Reading the atlas

- The [population register](https://data.bs.ch/explore/dataset/100125/) supplies monthly totals. The annual change compares the same month a year earlier.
- [LiDAR tree crown coverage](https://data.bs.ch/explore/dataset/100357/) measures area, including woodland and private gardens. The [tree inventory](https://data.bs.ch/explore/dataset/100052/) counts recorded trees. They answer different questions.
- The regional air temperature comparison uses the [Basel-Binningen station](https://data.geo.admin.ch/ch.meteoschweiz.ogd-nbcn/bas/ogd-nbcn_bas_y.csv). The ten-year window and the 1991â€“2020 reference period can overlap.
- The aerial photographs come from swisstopo. The [1946 orthophoto](https://www.swisstopo.admin.ch/de/orthobilder-swissimage-hist-1946) and the newer mosaic share a present-day municipal outline. Capture dates vary across the mosaic. The [Wiese gauge at Basel](https://www.hydrodaten.admin.ch/de/seen-und-fluesse/stationen-und-daten/2199) is downstream of Riehen.
- [Riehen 2200](https://sebastienspiess.ch/riehen-2200/sources.html) is an independent speculative 3D design. For actual municipal planning consult the [municipality](https://www.riehen.ch/).

## Run the atlas locally

Use Python 3.10 or newer from this directory. No account or access key is required.

```sh
python3 prepare.py
python3 -m http.server 8080 --bind 127.0.0.1 --directory runtime
```

Open [the local atlas](http://127.0.0.1:8080/regions/riehen/?lang=en#outlook). The first command copies this source snapshot and retrieves the listed resources from the published website. It checks fixed files against SHA-256 digests. Data feeds change over time. Repeating the command refreshes them. Use an empty runtime directory for a new build if a previous download failed. With an existing local mirror, use `python3 prepare.py --from-folder PATH_TO_PUBLIC_ROOT` instead.

## Scope

The source snapshot covers the atlas interface. The local inventory comparison uses just the earliest and latest snapshot of each series. The complete history, the separate 3D world and other projects in the site menu are available on the live site. External map tiles and address lookups require internet access. Submitted address searches go to swisstopo. You can select a point directly on the map instead. The map credits and source links in each view apply to the original datasets and third-party components. No data archive or infrastructure configuration is included here.

## Deutsch

Der unabhÃ¤ngige Ortsatlas zeigt, wie sich Riehen verÃ¤ndert. WÃ¤hle im Luftbildvergleich die Dorfkirche, das Niederholz oder den Sarasinpark. Unter Â«Gemeinde in ZahlenÂ» findest du die Entwicklung der BevÃ¶lkerung. Das Datenblatt fasst fÃ¼nf Kennzahlen mit Bezugszeit und Quellen zusammen. Der [Zukunftsentwurf fÃ¼r 2200](https://sebastienspiess.ch/riehen-2200/quellen.html) ist eine freie Interpretation auf realem GelÃ¤nde. Die [Gemeinde Riehen](https://www.riehen.ch/verwaltung/dienstleistungen/314_klimakonzept) beschreibt ihre eigenen Ziele fÃ¼r den Hitzeschutz.
