# The Signal Observatory · 1.0

[Deutsch](https://sebastienspiess.ch/commissions/signal-observatory/?lang=de) · [English](https://sebastienspiess.ch/commissions/signal-observatory/?lang=en) · [Simulation](https://sebastienspiess.ch/commissions/signal-observatory/learning/?lang=de)

## Erdbeben im Wochenvergleich

Der Rückblick zählt Ereignisse ab Magnitude 4,5 für sieben vollständige UTC-Tage. Verglichen wird mit früheren Wochen im gleichen Gebiet. Unter «Archiv und Regelprüfung» lassen sich auffällige Zeitfenster vergleichen. Die Simulation arbeitet separat mit künstlichen Daten. Es gibt keine Erdbebenprognose oder Gefahrenwarnung.

## Method and checks

[Dataset](https://sebastienspiess.ch/commissions/signal-observatory/data.json) · [USGS catalogue](https://earthquake.usgs.gov/fdsnws/event/1/) · [NASA EONET scope](https://eonet.gsfc.nasa.gov/what-is-eonet)

For each region and day, count distinct event IDs in the inclusive seven-day window. Compare with 52 to 156 prior disjoint weeks, excluding the current week. A window is marked if its count exceeds the 95th percentile and exceeds the median by at least five. Rectangular regions overlap with the worldwide total. EONET records provide separate context.

The release check reconstructed weekly totals from 38,274 catalogue entries through 2026-12-19. Across 1,455 dates and six regions, all 8,730 totals, review flags and historical summary statistics agreed within the published rounding precision. The archive samples every seventh day backwards for disjoint review counts. Its date picker also includes overlapping windows.

These figures describe a revised catalogue. They cannot reproduce what was known on each historical day. A review flag has no independently labelled outcome in this dataset, so the false alarm rate is unknown. An operational alert service would require independent case adjudication and prospective validation.
