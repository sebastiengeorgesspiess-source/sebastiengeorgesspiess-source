# REDCap Studio 0.3.2 · Full web editor

[Deutsch](https://sebastienspiess.ch/redcap-studio/bausteine/studio.html?lang=de) · [English](https://sebastienspiess.ch/redcap-studio/bausteine/studio.html?lang=en) · [Shared source](../source/) · [Terms](../source/app/public/LICENSE.txt)

Choose a blank Word document, Excel workbook, PDF or text file. Open existing REDCap dictionaries separately via **Dictionary (CSV)**. Review the proposed fields and compare them with the original before exporting. Always test the CSV in an empty test project. Use fictional material only. This independent tool is for evaluation.

The interface language selects German or English OCR. A template can be up to 8 MB. A PDF can have up to 80 pages, including 12 scans. The editor supports up to 500 fields per project. Check scanned labels, numbers, checkboxes and branching logic manually. Handwriting is unsupported.

## Build locally

Use a clean checkout with Python 3.12 and Node.js 20 or later. Run these commands in this directory.

```sh
node fetch.cjs
python -IB build.py
python -IB -m http.server 8843 --bind 127.0.0.1 --directory dist
```

Open [the local full editor](http://127.0.0.1:8843/studio.html). The fetch step needs Internet access and verifies each dependency against [assets.json](assets.json). It downloads Pyodide from npm, Python wheels from PyPI and the PDF.js and Tesseract assets from the public site. The build rechecks the hashes. Keep the dependency cache, generated examples and output out of Git. If rebuilding, serve only the current build files.

## How it works

- [build.py](build.py) assembles the editor from the [shared application](../source/app/) and a fixed list of modules. It generates the sample documents from the fictional questionnaire and spreadsheet rows.
- [bridge.js](bridge.js) routes editor operations to a local Web Worker. [worker.js](worker.js) loads the Python runtime and [bridge.py](bridge.py) adapts the shared import, validation and export logic. PDF.js renders pages and Tesseract recognises scanned text. The editor needs no REDCap account, server login or API key.
- Serve the generated static files only. The document policy blocks page fetches. Keep external analytics and third-party scripts out of this editor. The quick editor and licence links point to the public site.
- A CSV round trip preserves the tested ROME annotation. This does not install ROME or validate ontology codes.

## Browser tests

With the local server running, install Playwright in a separate terminal in this directory and run the tests.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node test.cjs
```

For an installed Edge browser set `BROWSER_CHANNEL=msedge` instead of downloading Chromium. The tests use synthetic files to check input formats, both OCR models, source review, export gating, CSV and ZIP generation and annotation preservation. They use the shared Python test fixtures.

See [third-party credits](credits.html) and the licence files in the build. The application remains subject to the [original terms](../source/app/public/LICENSE.txt).
