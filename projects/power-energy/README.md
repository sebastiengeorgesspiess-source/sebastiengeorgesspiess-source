# Power & Energy — 1.0.1

Source snapshot of [the live dashboard](https://sebastienspiess.ch/energy/), published 11 September 2026. Kept in this portfolio repository rather than creating another repository.

The dashboard compares reported electricity generation, grid load, physical cross-border flows and wholesale prices for Switzerland, Germany and France. Global outlook figures are kept separate from observations.

## Reading the public files · 18 December 2026

The September importer here documents the original Energy-Charts pipeline. The live site also publishes sections from ENTSO-E, SMARD and RTE. Check the provider, observation time and licence on each section before comparing countries. Refresh time and observation time answer different questions.

The integration test checks attribution by source, including mixed border-flow sources and older files without a provider field. These checks concern labels in the files. Refer to each provider for reuse conditions.

## September snapshot and limitations

Energy-Charts v2 was checked every 30 minutes by the September scheduler; monthly history is refreshed weekly. Failed sections retain previous valid values with their original retrieval date and a visible warning. Source licensing is checked before reuse. Power in MW and energy in GWh are different quantities. Storage discharge is not primary generation; physical flows are not commercial trade; wholesale prices are not household bills.

Monthly totals use local calendar boundaries, account for daylight saving time and require at least 99% coverage. Missing intervals are not scaled up. Incomplete totals remain missing. Country data coverage differs. IEA outlooks are published scenarios, not measured future outcomes.

## Reuse and tests

Python 3.11+; install `tzdata` on systems without the IANA timezone database. `python test_energy.py` runs deterministic unit tests. The snapshot integration test runs only when all three public JSON files are present under `energy/data/`:

- https://sebastienspiess.ch/energy/data/ch.json
- https://sebastienspiess.ch/energy/data/de.json
- https://sebastienspiess.ch/energy/data/fr.json

Run `python update_energy.py --output energy/data` to fetch data. This makes upstream requests and can take several minutes; respect the provider limits. This archive does not install a scheduler. Shared navigation, fonts, artwork and production configuration are not bundled, so the HTML is not a standalone website deployment. No credentials or private state are included. Third-party data retain their stated licences.
