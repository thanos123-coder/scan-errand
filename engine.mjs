export const example = {
  leaves: [
    {
      leaf: "13r",
      label: "13 recto",
      policy: "scan",
    },
    {
      leaf: "13v",
      label: "Blank verso",
      policy: "scan",
    },
    {
      leaf: "14",
      label: "Missing in original",
      policy: "absent",
    },
    {
      leaf: "Plate",
      label: "Foldout insert",
      policy: "scan",
    },
    {
      leaf: "15r",
      label: "15 recto",
      policy: "scan",
    },
    {
      leaf: "Guard",
      label: "Modern guard",
      policy: "skip",
    },
  ],
  captures: [
    {
      file: "L01.tif",
      leaf: "13r",
    },
    {
      file: "L02.tif",
      leaf: "Plate",
    },
    {
      file: "L03.tif",
      leaf: "Plate",
    },
    {
      file: "L04.tif",
      leaf: "15r",
    },
    {
      file: "L05.tif",
      leaf: "Loose",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function rising(values) {
  // Track the smallest possible last position at each attainable length.
  const tails = [],
    back = [],
    lengths = [];
  for (let i = 0; i < values.length; i++) {
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (values[tails[mid]] < values[i]) lo = mid + 1;
      else hi = mid;
    }
    lengths.push(lo + 1);
    back[i] = tails[lo - 1] ?? -1;
    tails[lo] = i;
  }
  const chosen = new Set();
  for (let i = tails.at(-1); i >= 0; i = back[i]) chosen.add(i);
  return { chosen, lengths };
}

function group(rows, key) {
  const out = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(row);
  }
  return out;
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

export function analyze(input) {
  const { leaves, captures } = input,
    inventory = ids(leaves, "leaf");
  ids(captures, "file");
  check(leaves.length + captures.length <= 100000, "Limit the log and manifest to 100,000 rows combined");
  const position = new Map();
  for (const [i, p] of leaves.entries()) {
    fields(p, "label");
    check(["scan", "absent", "skip"].includes(p.policy), "Choose scan, absent or skip for " + p.leaf);
    position.set(p.leaf, i);
  }
  for (const c of captures) fields(c, "leaf");
  const files = group(captures, (c) => c.leaf),
    eligible = captures.filter(
      (c) => inventory.get(c.leaf)?.policy === "scan" && files.get(c.leaf).length === 1,
    );
  const positions = eligible.map((c) => position.get(c.leaf));
  const { chosen: stable, lengths: left } = rising(positions);
  const right = rising(positions.map((v) => -v).reverse()).lengths.reverse();
  // Exactly one image occupies each rank of a longest reference chain.
  const possible = positions.map((_, i) => left[i] + right[i] - 1 === stable.size);
  const rankCounts = new Uint32Array(stable.size + 1);
  for (const [i, ok] of possible.entries()) if (ok) rankCounts[left[i]]++;
  const referenceChoices = eligible.map(({ file, leaf }, i) => ({
    file,
    leaf,
    position: positions[i] + 1,
    selected: stable.has(i),
    rank: possible[i] ? left[i] : "",
    candidatesAtRank: possible[i] ? rankCounts[left[i]] : 0,
    status: !possible[i]
      ? "Outside all longest sequences"
      : rankCounts[left[i]] === 1
        ? "Required in every longest sequence"
        : "Alternative reference",
  }));
  const competingRanks = rankCounts.filter((n) => n > 1).length;
  const referenceSummary = [
    {
      eligible: eligible.length,
      references: stable.size,
      competingRanks,
      ambiguous: competingRanks > 0,
      action: !stable.size
        ? "No eligible images"
        : competingRanks
          ? "Review alternate boundaries before retrieval"
          : "One longest reference sequence",
    },
  ];
  const reference = new Map(),
    byFile = new Map(eligible.map((c) => [c.file, c.leaf]));
  for (const i of stable) reference.set(eligible[i].leaf, eligible[i].file);
  // Two sweeps find trustworthy neighbors even across a run of missed pages.
  const next = [],
    manifest = [],
    slips = [];
  let after = "",
    before = "";
  for (let i = leaves.length - 1; i >= 0; i--) {
    next[i] = after;
    after = reference.get(leaves[i].leaf) ?? after;
  }
  for (const [i, p] of leaves.entries()) {
    const matches = files.get(p.leaf) ?? [];
    const status =
      p.policy !== "scan"
        ? matches.length
          ? "Excluded capture"
          : p.policy === "absent"
            ? "Absent in original"
            : "Intentional omission"
        : !matches.length
          ? "Rescan"
          : matches.length > 1
            ? "Duplicate"
            : reference.has(p.leaf)
              ? "Reference"
              : "Check order";
    manifest.push({ ...p, position: i + 1, files: matches.map((c) => c.file).join(" | "), status });
    if (status === "Rescan")
      slips.push({
        position: i + 1,
        leaf: p.leaf,
        label: p.label,
        before,
        beforeLeaf: byFile.get(before) ?? "",
        after: next[i],
        afterLeaf: byFile.get(next[i]) ?? "",
      });
    before = reference.get(p.leaf) ?? before;
  }
  for (const c of captures)
    if (!inventory.has(c.leaf))
      manifest.push({
        leaf: c.leaf,
        label: "",
        policy: "",
        position: "",
        files: c.file,
        status: "Extra file",
      });
  return {
    slips,
    manifest,
    reconciliation: reconcile(leaves, captures, reference, inventory, files),
    referenceChoices,
    referenceSummary,
  };
}

function reconcile(leaves, captures, reference, inventory, files) {
  const positions = new Map(captures.map((c, i) => [c.file, i]));
  const out = [];
  let leafStart = 0,
    fileStart = 0,
    before = "";
  // Increasing references give disjoint half-open slices on both clocks.
  for (let i = 0; i <= leaves.length; i++) {
    const after = i < leaves.length ? reference.get(leaves[i].leaf) : "";
    if (i < leaves.length && !after) continue;
    const fileEnd = after ? positions.get(after) : captures.length;
    const expected = leaves.slice(leafStart, i).filter((x) => x.policy === "scan");
    const missing = expected.filter((x) => !files.has(x.leaf));
    if (missing.length) {
      const rows = captures.slice(fileStart, fileEnd);
      const names = (list) => list.map((x) => x.file).join(" | ");
      const rawDifference = rows.length - expected.length;
      const excluded = rows.filter((c) => inventory.has(c.leaf) && inventory.get(c.leaf).policy !== "scan");
      out.push({
        before,
        after,
        firstPosition: leafStart + 1,
        lastPosition: i,
        missingLeaves: missing.map((x) => x.leaf).join(" | "),
        required: expected.length,
        captured: rows.length,
        rawDifference,
        inspectFiles: names(rows),
        duplicates: names(rows.filter((c) => files.get(c.leaf).length > 1)),
        extraFiles: names(rows.filter((c) => !inventory.has(c.leaf))),
        excludedFiles: names(excluded),
        action: !rows.length
          ? "Check original for rescan"
          : rawDifference < 0
            ? "Inspect labels and apparent shortage"
            : rawDifference > 0
              ? "Review surplus captures"
              : "Review labels before retrieval",
      });
    }
    leafStart = i + 1;
    fileStart = fileEnd + 1;
    before = after;
  }
  return out;
}
