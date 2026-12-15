# Scan Errand

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Align the page log for a bound volume to a capture manifest and produce a rescan slip that accounts for inserts, blanks and intentional omissions.**

## Who would open it

As a digitization technician, you compare a ledger’s collation log against last night’s captures. Leaf 14 never existed in the damaged original, a blank verso needs a scan and a folded insert has two files. Prepare a retrieval slip without requesting the nonexistent leaf.

## Inspect files before requesting rescans

A technician preparing a retrieval request must decide whether to inspect existing files first. A blank verso may appear missing because a nearby file was mislabeled as the insert. Scan Errand supplies individual slips and a separate manifest, leaving the technician to reconcile physical leaves with intervening files manually.

A reconciliation sheet groups missing leaves by reference images and isolates nearby captures that may need relabeling.

Select `reconciliation` in **Results**. Compare missing leaves and captures between the same two reference files. Raw difference counts all intervening files minus required leaves. Inspect duplicate, unlisted and excluded files before deciding what to retrieve.

**Worked example** — Between L01.tif and L04.tif the log requires 13v and Plate. Both intervening files say Plate, and L05.tif is outside the interval.

## Research and comparison

* [American Philosophical Society digitization guidelines](https://americanphilosophicalsociety.github.io/APS_digitization/digitization/) — The quality checklist compares filenames, physical and digital page counts and page order. A small interval bounded by checked images is a practical unit for those comparisons.

* [CLIR on assessing digitization quality](https://www.clir.org/pubs/reports/pub141/sec3/) — Automated checks can inspect names and integrity while missed pages and image defects still call for visual inspection. A discrepancy should start a review before changing any labels.

The APS checklist calls for a comparison against the physical item. Scan Errand already establishes provisional reference files and can narrow that comparison to the exact stretches where a rescan or relabeling decision is needed.

## Design and verification for version 0.2

Add a reconciliation sheet grouping missing required leaves by neighboring reference images. List the files physically between those references in the supplied capture sequence, flag duplicates and unknown labels, and show required leaves versus available captures in the interval.

Walk both inventories between successive reference pairs, including the open ends. Count only leaves marked for scanning on the physical side. Keep excluded material explicit on the file side. Separate a raw shortage from an equal-count discrepancy and name the files to inspect first. Each interval is visited once after the existing ordering pass.

**Check this case** — Between L01 and L04 the log needs 13v and Plate. L02 and L03 both say Plate. Compare both before retrieving the ledger. L05 falls outside this interval. Removing L03 makes L02 a reference and leaves an empty interval for 13v. Leaf 14 never becomes a request.

A balanced count does not prove a mislabeled scan. Reference labels can also be wrong, and only image review can settle the discrepancy.

**Implementation limits** — Counts include all captured files inside the interval. Neither a balanced count nor a familiar file name establishes image identity.

## Follow-up review

The manifest now flags ties between equally long reference sequences and identifies which images compete for each position.

Check ambiguous in referenceSummary before using a retrieval slip. Compare selected images with other candidates at the same rank in referenceChoices.

**Regression case** — When images A, C, B, D refer to leaves in alphabetical order, B and C compete for rank 2. Removing C leaves a unique sequence.

Only unique captures of required leaves are eligible. Alternatives at different ranks may be incompatible.

## Alternate example · The duplicate foldout is removed

Remove the duplicate foldout file L03.tif. L02.tif becomes a reliable reference, narrowing the missing 13v search to the space between L01.tif and L02.tif.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `slips` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Match both reference leaf IDs to their filenames before rescanning. Correcting a duplicate can change which neighboring leaf is a reliable guide.

## Why build a separate tool

Distinguish a missing original from a missed capture and locate each exception between the nearest verified images.

Try that task with [scantailor/scantailor](https://github.com/scantailor/scantailor) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`digitization quality stars:>=1000`](https://github.com/search?type=repositories&q=digitization+quality+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`digitization quality in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=digitization+quality+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`leaves`** — List unique leaf identifiers in physical order with label and policy. Use scan for required pages including blanks and inserts, absent for missing originals or skip for deliberate omissions.

* **`captures`** — List unique file identifiers in capture order with their recorded leaf. Unknown leaf identifiers are allowed so they can be investigated.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Count captures per leaf. From required leaves with exactly one file, find a longest increasing sequence of physical positions in capture order. Use this sequence as provisional reference points. Classify other files as extras, duplicates, excluded captures or possible order errors. Locate each required missing leaf between the nearest reference files on either side.

## What to do with the result

The operator brings slips to the scanner to retrieve missed pages. The manifest table preserves omission reasons and the files requiring inspection. Reassign an incorrectly labeled file before ordering a rescan.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`leaves`** — `leaf` (string), `label` (string), `policy` (string)

* **`captures`** — `file` (string), `leaf` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`slips`** · 1 → 1 rows. `position`, `leaf`, `label`, `before`, `beforeLeaf`, `after`, `afterLeaf`.

* **`manifest`** · 7 → 7 rows. `leaf`, `label`, `policy`, `position`, `files`, `status`.

* **`reconciliation`** · 1 → 1 rows. `before`, `after`, `firstPosition`, `lastPosition`, `missingLeaves`, `required`, `captured`, `rawDifference`, `inspectFiles`, `duplicates`, `extraFiles`, `excludedFiles`, `action`.

* **`referenceChoices`** · 2 → 3 rows. `file`, `leaf`, `position`, `selected`, `rank`, `candidatesAtRank`, `status`.

* **`referenceSummary`** · 1 → 1 rows. `eligible`, `references`, `competingRanks`, `ambiguous`, `action`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Reference points depend on accurate labels. A file can be present yet blurred or incorrectly cropped. Examine the images before closing a slip.

## Acceptance cases

An absent leaf generates no slip. A required blank without a file does. Duplicate images cannot serve as reference points. A missing first page has no preceding file.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* A required blank is bounded by verified neighbors only
* Correcting one identifier eliminates a rescan
* First missing leaf has no previous file
* Repeated file identifiers are rejected
* Clearing a duplicate changes both the reference file and the physical leaf
* The balanced interval isolates duplicate labels from the loose file
* A cleared duplicate narrows the actual shortage
* No references still yields one grouped request with exclusions separate
* Multiple intervals partition open-end and internal files
* A crossing before a missing leaf gives two equally long reference choices
* Reject excessive exported text before serialization

## Pilot before broader release

Compare a volume with a physical page check. Record overlooked leaves, unnecessary rescans and trips back to storage.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
