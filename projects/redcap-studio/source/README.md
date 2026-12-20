# REDCap Studio 0.3.2 · Standalone edition

Turn a blank questionnaire into a draft REDCap data dictionary. Review the variable names, response codes, validation rules and branching logic before exporting a CSV. This independent pilot has no official affiliation with REDCap or Vanderbilt University. Use fictional inputs only and validate imports in an empty test project.

[Browser edition and guides](../README.md) · [Terms of use](app/public/LICENSE.txt)

## Run locally

Use Python 3.12 in a virtual environment. For scanned documents install Poppler and Tesseract with German and English language data. On Debian or Ubuntu the packages are `poppler-utils`, `tesseract-ocr`, `tesseract-ocr-deu` and `tesseract-ocr-eng`.

From this directory on Linux or macOS run

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python prepare_examples.py
cd app
python -B server.py
```

On Windows use `py -3.12 -m venv .venv` and `.\.venv\Scripts\Activate.ps1` in PowerShell for the first two steps. Make sure the OCR commands are on PATH for scanned documents.

Open [the local editor](http://127.0.0.1:8793/) and keep the service on loopback. Stop it with Ctrl+C. The local workflow needs no REDCap account or API credential. The startup banner reports the underlying pilot version. The release identifier is `studio_release` in the health response.

## Check the release

From this directory with the environment active, generate the examples before running the tests. The generator overwrites the three sample documents in `app/examples/`. The source fixtures describe a fictional visit and follow-up.

```sh
python prepare_examples.py
node --test editor.test.cjs
cd app
python -B -m unittest discover -s tests
```

Use Node.js 20 or newer for the editor test. For a manual check import `fragebogen.txt`, then compare the draft with the generated DOCX, PDF and spreadsheet. Check the two conditional follow-up fields and review the CSV before any test import.

## Distribution

This directory contains the application modules, browser assets, tests and example sources. Dependencies are installed separately. The public build uses neutral branding, loopback defaults and public export and health identifiers. Site-specific installers, gateway settings, operational records and prebuilt images are excluded. The [terms](app/public/LICENSE.txt) permit personal use and internal evaluation and restrict redistribution.
