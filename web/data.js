// Standalone synthetic dataset. No local data or network access.
{
  const N = [],
    E = [],
    groups = ["paper", "journal", "scholar", "motion", "dev", "tools"];
  const starts = [];
  const actions = [
    "index",
    "outline",
    "references",
    "style",
    "figures",
    "sources",
    "proof",
    "draft",
    "search",
    "read",
    "extract",
    "analyze",
    "check",
    "format",
    "preview",
    "export",
    "compare",
    "review",
    "label",
    "build",
    "test",
    "package",
    "publish",
    "archive",
  ];
  for (let g = 0; g < 6; g++)
    for (let j = 0; j < [24, 14, 12, 17, 21, 8][g]; j++) {
      if (!j) starts.push(N.length);
      let n = groups[g] + "-" + actions[j],
        d = "Example workflow for " + groups[g] + " · " + actions[j],
        src = "---\nname: " + n + "\ndescription: " + d + "\n---\n";
      if (j)
        for (let k of new Set([0, Math.floor(j / 2)])) {
          let t = starts[g] + k;
          E.push([N.length, t, k ? 0 : 1, src.split("\n").length]);
          src += (k ? "Related: " : "$") + N[t].n + "\n";
        }
      if (g && j === 2) {
        const to = starts[g - 1];
        E.push([N.length, to, 1, src.split("\n").length]);
        src += "$" + N[to].n + "\n";
      }
      if (!N.length) src += "[guide](missing.md)\n";
      N.push({
        n,
        d,
        g,
        s: "demo/" + n,
        src,
        l: src.length,
        tokens: Math.ceil(src.length / 4),
        metaTokens: Math.ceil((d + n).length / 4),
        aliases: [],
      });
    }
  globalThis.snapshot = [
    N,
    E,
    [[0, "SL003", "missing.md", 5, -1]],
    new Date().toISOString().slice(0, 10),
    [],
    true,
  ];
}
