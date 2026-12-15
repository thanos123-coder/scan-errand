import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("A required blank is bounded by verified neighbors only", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.deepEqual(r.slips, [
    {
      position: 2,
      leaf: "13v",
      label: "Blank verso",
      before: "L01.tif",
      beforeLeaf: "13r",
      after: "L04.tif",
      afterLeaf: "15r",
    },
  ]);
  assert.equal(r.manifest[2].status, "Absent in original");
  assert.equal(r.manifest[3].status, "Duplicate");
  assert.equal(r.manifest.at(-1).status, "Extra file");
});

test("Correcting one identifier eliminates a rescan", () => {
  const input = structuredClone(example);
  input.captures[1].leaf = "13v";
  const r = analyze(input);
  assert.equal(r.slips.length, 0);
  assert.equal(r.manifest[3].status, "Reference");
});

test("First missing leaf has no previous file", () => {
  const input = structuredClone(example);
  input.captures.shift();
  assert.equal(analyze(input).slips[0].before, "");
});

test("Repeated file identifiers are rejected", () => {
  const input = structuredClone(example);
  input.captures.push(input.captures[0]);
  assert.throws(() => analyze(input), /Duplicate file/);
});

test("Clearing a duplicate changes both the reference file and the physical leaf", () => {
  const x = structuredClone(example);
  x.captures.splice(2, 1);
  const [slip] = analyze(x).slips;
  assert.equal(slip.after, "L02.tif");
  assert.equal(slip.afterLeaf, "Plate");
  assert.equal(slip.beforeLeaf, "13r");
  x.captures = [];
  assert.ok(analyze(x).slips.every((s) => !s.afterLeaf && !s.beforeLeaf));
});

test("The balanced interval isolates duplicate labels from the loose file", () => {
  const [v] = analyze(example).reconciliation;
  assert.deepEqual(
    [v.required, v.captured, v.missingLeaves, v.duplicates, v.rawDifference],
    [2, 2, "13v", "L02.tif | L03.tif", 0],
  );
  assert.equal(v.extraFiles, "");
  assert.equal(v.action, "Review labels before retrieval");
});
test("A cleared duplicate narrows the actual shortage", () => {
  const x = structuredClone(example);
  x.captures.splice(2, 1);
  const [v] = analyze(x).reconciliation;
  assert.deepEqual([v.before, v.after, v.rawDifference], ["L01.tif", "L02.tif", -1]);
  x.captures.splice(1, 0, { file: "retake", leaf: "13v" });
  assert.deepEqual(analyze(x).reconciliation, []);
});
test("No references still yields one grouped request with exclusions separate", () => {
  const x = structuredClone(example);
  x.captures = [
    { file: "guard", leaf: "Guard" },
    { file: "unlisted", leaf: "Extra" },
  ];
  const r = analyze(x).reconciliation;
  assert.equal(r.length, 1);
  assert.deepEqual(
    [r[0].before, r[0].after, r[0].required, r[0].captured, r[0].excludedFiles, r[0].extraFiles],
    ["", "", 4, 2, "guard", "unlisted"],
  );
  assert.equal(r[0].missingLeaves, "13r | 13v | Plate | 15r");
});
test("Multiple intervals partition open-end and internal files", () => {
  const x = structuredClone(example);
  x.captures.unshift({ file: "loose", leaf: "X" });
  x.leaves.unshift({ leaf: "start", label: "first", policy: "scan" });
  x.leaves.push({ leaf: "end", label: "last", policy: "scan" });
  const r = analyze(x).reconciliation;
  assert.deepEqual(
    r.map((v) => [v.missingLeaves, v.captured]),
    [
      ["start", 1],
      ["13v", 2],
      ["end", 1],
    ],
  );
});

test("A crossing before a missing leaf gives two equally long reference choices", () => {
  const leaves = ["A", "B", "C", "Missing", "D"].map((leaf) => ({ leaf, label: leaf, policy: "scan" }));
  const captures = ["A", "C", "B", "D"].map((leaf) => ({ leaf, file: leaf + ".tif" }));
  const r = analyze({ leaves, captures });
  assert.deepEqual(
    r.referenceChoices.map((q) => [q.rank, q.candidatesAtRank]),
    [
      [1, 1],
      [2, 2],
      [2, 2],
      [3, 1],
    ],
  );
  assert.equal(r.referenceSummary[0].ambiguous, true);
  assert.equal(r.referenceChoices.filter((q) => q.rank === 2 && q.selected).length, 1);
  captures.splice(1, 1);
  assert.equal(analyze({ leaves, captures }).referenceSummary[0].ambiguous, false);
  assert.equal(analyze({ leaves, captures: [] }).referenceSummary[0].references, 0);
});
import { calculate } from "./workspace.mjs";
test("Reject excessive exported text before serialization", () => {
  const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
    longText = "a".repeat(20000);
  const x = {
    leaves: array(13502, (j) => ({ leaf: "P" + j, label: "Leaf", policy: "scan" })),
    captures: [
      { file: longText, leaf: "P0" },
      { file: longText.slice(1) + "b", leaf: "P13501" },
    ],
  };
  assert.throws(() => calculate(x), /too large|split|excessive|limit/i);
});
