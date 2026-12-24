import fs from "node:fs";
import p from "node:path";
import os from "node:os";
import { parse } from "yaml";
export function rootsFor(options = {}) {
  if (options.path?.length)
    return options.path.map((dir, i) => ({
      dir: p.resolve(dir),
      label: "custom" + (i + 1),
      required: true,
    }));
  const out = [];
  for (const [dir, scope] of [
    [os.homedir(), "user"],
    [process.cwd(), "project"],
  ]) {
    for (const kind of ["codex", "claude", "agents"]) {
      if (options.agent && kind !== "agents" && kind !== options.agent)
        continue;
      out.push({
        dir: p.join(dir, "." + kind, "skills"),
        label: scope + "/." + kind,
      });
    }
  }
  return out;
}
function inside(dir, file) {
  let rel = p.relative(dir, file);
  return !p.isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + p.sep);
}
const group = (n) =>
  ["nature-", "cnki-", "gs-", "gsap-"].findIndex((x) => n.startsWith(x));
const terms = (s) =>
  new Set(s.toLowerCase().match(/[a-z0-9_-]+|[\u3400-\u9fff]/g));
const tokens = (s) =>
  Math.max(
    1,
    Math.ceil(
      s.replace(/[^\x00-\x7f]/g, "").length / 4 +
        (s.match(/[^\x00-\x7f]/g) || []).length,
    ),
  );
export function scan(roots) {
  const N = [],
    E = [],
    F = [],
    seen = new Map(),
    dirs = [],
    warnings = [];
  const issue = (i, num, msg, line = 0, other = -1) =>
    F.push([
      i,
      "SL" + String(num).padStart(3, "0"),
      String(msg).slice(0, 240),
      line,
      other,
    ]);
  for (const root of roots) {
    if (!fs.existsSync(root.dir) && !root.required) continue;
    if (
      !root.required &&
      root.label.startsWith("project/") &&
      (fs.lstatSync(root.dir).isSymbolicLink() ||
        fs.lstatSync(p.dirname(root.dir)).isSymbolicLink())
    ) {
      warnings.push(root.label);
      continue;
    }
    const real = fs.realpathSync(root.dir);
    if (!fs.statSync(real).isDirectory())
      throw Error("Expected a directory: " + root.dir);
    dirs.push({ ...root, real });
  }
  function inspect(dir, label, depth) {
    let list;
    try {
      list = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      warnings.push(label);
      return;
    }
    const doc = list.find((d) => d.name === "SKILL.md");
    if (!doc) {
      if (depth >= 3) return;
      for (const child of list) {
        if (
          child.name.startsWith(".") ||
          ["node_modules", "fixtures", "testdata"].includes(child.name)
        )
          continue;
        let target = p.join(dir, child.name),
          key = label + "/" + child.name;
        if (child.isSymbolicLink()) {
          try {
            target = fs.realpathSync(target);
          } catch {
            issue(-1, 10, key);
            continue;
          }
          if (!dirs.some((r) => inside(r.real, target))) {
            warnings.push(key);
            continue;
          }
        }
        if (
          child.isDirectory() ||
          (child.isSymbolicLink() && fs.statSync(target).isDirectory())
        )
          inspect(target, key, depth + 1);
      }
      return;
    }
    let file = p.join(dir, "SKILL.md"),
      src;
    try {
      file = fs.realpathSync(file);
      if (!dirs.some((r) => inside(r.real, file))) {
        warnings.push(label);
        return;
      }
      if (seen.has(file)) {
        N[seen.get(file)].aliases.push(label);
        return;
      }
      const stat = fs.statSync(file);
      if (!stat.isFile() || stat.size > 2 * 1024 * 1024) {
        warnings.push(label);
        return;
      }
      src = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    } catch {
      if (doc.isSymbolicLink()) issue(-1, 10, label + "/SKILL.md");
      else warnings.push(label);
      return;
    }
    let i = N.length;
    seen.set(file, i);
    let header = /^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?$/m.exec(src),
      meta = {};
    try {
      if (header?.index === 0)
        meta = parse(header[1], { maxAliasCount: 0 }) || {};
      else if (src.startsWith("---")) throw Error();
    } catch {
      issue(i, 4, "YAML", 1);
    }
    let name = typeof meta.name === "string" ? meta.name.trim() : "",
      d = typeof meta.description === "string" ? meta.description.trim() : "";
    if (!name || !d)
      issue(
        i,
        5,
        [!name && "name", !d && "description"].filter(Boolean).join(", "),
        1,
      );
    name ||= p.basename(dir);
    let g = group(name);
    if (g < 0)
      g =
        /superpowers|review|development|plans|debugging|brainstorming|worktrees|verification|dispatching|writing-skills/.test(
          name,
        )
          ? 4
          : 5;
    N.push({
      n: name,
      d,
      s: label,
      g,
      l: src.length,
      src,
      tokens: tokens(src),
      metaTokens: tokens(name + " " + d),
      aliases: [],
    });
    if (src.length > 15000) issue(i, 8, src.length + " > 15000");
  }
  for (const r of dirs) inspect(r.real, r.label, 0);
  const files = [...seen.keys()];
  const names = new Map(),
    words = N.map((n) => terms(n.d));
  N.forEach(({ n }, i) => {
    if (!names.has(n)) names.set(n, []);
    names.get(n).push(i);
  });
  for (let i = 0; i < N.length; i++) {
    let node = N[i],
      matches = new Map(),
      missing = new Set();
    for (let j = 0; j < i; j++) {
      let prev = N[j];
      if (node.src === prev.src) issue(i, 1, prev.s, 0, j);
      else if (node.n === prev.n) issue(i, 2, prev.s, 0, j);
      else if (node.d.length >= 28 && prev.d.length >= 28) {
        let same = 0;
        for (let k of words[i]) if (words[j].has(k)) same++;
        let score = same / (words[i].size + words[j].size - same);
        if (score >= 0.85)
          issue(i, 9, Math.round(score * 100) + "% · " + prev.n, 0, j);
      }
    }
    function add(j, t, l) {
      if (i !== j && (!matches.has(j) || matches.get(j)[2] < t))
        matches.set(j, [i, j, t, l]);
    }
    const file = files[i];
    let fence = false;
    node.src.split(/\r?\n/).forEach((line, k) => {
      if (/^\s*(?:\x60{3}|~~~)/.test(line)) {
        fence = !fence;
        return;
      }
      if (fence) return;
      for (let link of line
        .replace(/\x60[^\x60]*\x60/g, "")
        .matchAll(/\]\(([^)\s]+)\)/g)) {
        let dest = link[1].split(/[?#]/)[0];
        if (!dest || /^(?:\w+:|[\/\\~$])/.test(dest)) continue;
        try {
          let target = p.resolve(p.dirname(file), decodeURIComponent(dest));
          if (!dirs.some((r) => inside(r.real, target))) continue;
          let resolved = fs.realpathSync(target);
          if (seen.has(resolved)) add(seen.get(resolved), 1, k + 1);
        } catch {
          issue(i, 3, dest, k + 1);
        }
      }
      for (let match of line.matchAll(
        /(?<![\w-])(\$|superpowers:|skills\/|\x60)?([a-zA-Z0-9_]+(?:[-.][\w]+)*)(?![\w-])/g,
      )) {
        let [, prefix, n] = match,
          ids = names.get(n);
        if (!ids && n.endsWith(".md")) {
          n = n.slice(0, -3);
          ids = names.get(n);
        }
        if (ids?.length === 1 && (prefix || n.includes("-")))
          add(ids[0], prefix ? 1 : 0, k + 1);
        else if (
          (prefix === "superpowers:" ||
            (prefix === "$" && /^[a-z]+-/.test(n))) &&
          !missing.has(n) &&
          !ids
        ) {
          issue(i, 6, n, k + 1);
          missing.add(n);
        }
      }
    });
    E.push(...matches.values());
  }
  const adj = N.map(() => []);
  for (const [a, b, t] of E) if (t) adj[a].push(b);
  for (let i = 0; i < N.length; i++) {
    let seen = new Set(),
      stack = [...adj[i]];
    while (stack.length) {
      let j = stack.pop();
      if (i === j) {
        issue(i, 7, N[i].n);
        break;
      }
      if (!seen.has(j)) {
        seen.add(j);
        stack.push(...adj[j]);
      }
    }
  }
  return [N, E, F, new Date().toLocaleDateString("sv-SE"), warnings];
}
