# Changes

## 0.2.0 · 15 December 2026

A reconciliation sheet groups missing leaves by reference images and isolates nearby captures that may need relabeling.

Between L01.tif and L04.tif the log requires 13v and Plate. Both intervening files say Plate, and L05.tif is outside the interval.

The manifest now flags ties between equally long reference sequences and identifies which images compete for each position.

When images A, C, B, D refer to leaves in alphabetical order, B and C compete for rank 2. Removing C leaves a unique sequence.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Align the page log for a bound volume to a capture manifest and produce a rescan slip that accounts for inserts, blanks and intentional omissions. Includes offline editing, example inputs, CLI, result exports and automated checks.
