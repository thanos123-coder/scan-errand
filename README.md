# Scan Errand

Align the page log for a bound volume to a capture manifest and produce a rescan slip that accounts for inserts, blanks and intentional omissions.

As a digitization technician, you compare a ledger’s collation log against last night’s captures. Leaf 14 never existed in the damaged original, a blank verso needs a scan and a folded insert has two files. Prepare a retrieval slip without requesting the nonexistent leaf.

## Inspect files before requesting rescans

A reconciliation sheet groups missing leaves by reference images and isolates nearby captures that may need relabeling. Between L01.tif and L04.tif the log requires 13v and Plate. Both intervening files say Plate, and L05.tif is outside the interval.

The manifest now flags ties between equally long reference sequences and identifies which images compete for each position.

![Scan Errand offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `reconciliation` in Results. Compare missing leaves and captures between the same two reference files. Raw difference counts all intervening files minus required leaves. Inspect duplicate, unlisted and excluded files before deciding what to retrieve.

Check ambiguous in referenceSummary before using a retrieval slip. Compare selected images with other candidates at the same rank in referenceChoices.

Counts include all captured files inside the interval. Neither a balanced count nor a familiar file name establishes image identity. Only unique captures of required leaves are eligible. Alternatives at different ranks may be incompatible.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The duplicate foldout is removed** — Remove the duplicate foldout file L03.tif. L02.tif becomes a reliable reference, narrowing the missing 13v search to the space between L01.tif and L02.tif.

Choose **Compare examples** to load the second case and inspect `slips`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Match both reference leaf IDs to their filenames before rescanning. Correcting a duplicate can change which neighboring leaf is a reliable guide.

## Input reference

- **`leaves`** · List unique leaf identifiers in physical order with label and policy. Use scan for required pages including blanks and inserts, absent for missing originals or skip for deliberate omissions.
  
  Headers — `leaf`, `label`, `policy`
- **`captures`** · List unique file identifiers in capture order with their recorded leaf. Unknown leaf identifiers are allowed so they can be investigated.
  
  Headers — `file`, `leaf`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `slips` · 1 sample rows
- `manifest` · 7 sample rows
- `reconciliation` · 1 sample rows
- `referenceChoices` · 2 sample rows
- `referenceSummary` · 1 sample rows

First row of `reconciliation` from the included example

```json
{
  "before": "L01.tif",
  "after": "L04.tif",
  "firstPosition": 2,
  "lastPosition": 4,
  "missingLeaves": "13v",
  "required": 2,
  "captured": 2,
  "rawDifference": 0,
  "inspectFiles": "L02.tif | L03.tif",
  "duplicates": "L02.tif | L03.tif",
  "extraFiles": "",
  "excludedFiles": "",
  "action": "Review labels before retrieval"
}
```

The operator brings slips to the scanner to retrieve missed pages. The manifest table preserves omission reasons and the files requiring inspection. Reassign an incorrectly labeled file before ordering a rescan.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv reconciliation
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace leaves=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `scan-errand --demo`. Remove it with `npm uninstall --global scan-errand`.

## Method and limits

Count captures per leaf. From required leaves with exactly one file, find a longest increasing sequence of physical positions in capture order. Use this sequence as provisional reference points. Classify other files as extras, duplicates, excluded captures or possible order errors. Locate each required missing leaf between the nearest reference files on either side.

Reference points depend on accurate labels. A file can be present yet blurred or incorrectly cropped. Examine the images before closing a slip.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
