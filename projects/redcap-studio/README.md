# REDCap Studio · Formularwerkstatt

[Open the full editor](https://sebastienspiess.ch/redcap-studio/bausteine/studio.html?lang=de) · [Full web source and build instructions](web/) · [Quick editor](https://sebastienspiess.ch/redcap-studio/bausteine/) · [German guide](https://sebastienspiess.ch/redcap-studio/hilfe.html) · [English guide](https://sebastienspiess.ch/redcap-studio/guide.html)

## Full web editor 0.3.2

Import blank Word, Excel, text and PDF templates in your browser. Select German or English for OCR, compare fields with the original, then review the dictionary and download the test package. Use fictional metadata only. Validate all imports in an empty test project.

The [web build](web/) shares the [application code](source/app/) with the standalone edition. It uses local browser processing. The full editor and the smaller quick editor are available separately.

## Standalone 0.3.2

[Application source, local setup and tests](source/) · [Terms of use](source/app/public/LICENSE.txt)

The standalone edition includes the Python server, document import, OCR integration, editor and export checks. The checksums below cover the quick editor only.

## Quick editor 0.3.2 · 20 December 2026

The browser edition helps research teams turn blank questionnaires and tab-separated field definitions into draft instruments. You can review answer labels and codes separately, locate repeated variable names and filter the field list to pending decisions.

### Reproduce the example

1. Choose **Use a questionnaire**, then **Paste questions or Excel rows**.
2. Insert the five example field types and create a draft. Expect six fields including the record identifier.
3. Open the contact method field. Check both answer labels against the original. Change a code to match another code and verify that the editor flags the duplicate.
4. Restore the unique code and review every field. Validate the resulting dictionary in an empty test project.

Use fictional metadata without participant information. Review every field before import. This independent tool has no official affiliation with REDCap or Vanderbilt University. The [terms of use](https://sebastienspiess.ch/redcap-studio/LICENSE.txt) apply.

### Verify the public release

Run `node --test release.test.cjs` with Node.js 20 or later. The tests read the browser modules listed in `SHA256SUMS` from a local folder supplied via `STUDIO_DIR`, or download them from the public editor over HTTPS. They verify the original bytes before loading the field model and import logic in a test context. Updates may retire older web assets.

This release record covers the quick editor. It excludes deployment packages, institutional settings, private file processing and user data.
