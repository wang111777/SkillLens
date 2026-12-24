import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scan, rootsFor } from "../scanner.js";
import { serve } from "../server.js";
import { execFileSync } from "node:child_process";
const fixture = (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lens-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const add = (
    dir,
    name,
    body = "",
    desc = "shared sufficiently long text for similarity check",
  ) => {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    fs.writeFileSync(
      path.join(root, dir, "SKILL.md"),
      name
        ? "---\nname: " + name + "\ndescription: " + desc + "\n---\n" + body
        : body,
    );
  };
  return { root, add, read: () => scan(rootsFor({ path: [root] })) };
};
test("all ten rules, evidence, no script execution", (t) => {
  const { add, root, read } = fixture(t);
  add(
    "a",
    "alpha",
    "$beta [missing](docs/missing.md) $not-here\n" + "x".repeat(15001),
  );
  add("b", "beta", "$alpha");
  add("c", "same", "first");
  add("d", "same", "first");
  add("e", "same", "second");
  add("bad", null, "---\nname: [\n---\n");
  add("empty", null, "plain");
  fs.symlinkSync(
    path.join(root, "absent"),
    path.join(root, "dangling"),
    "junction",
  );
  const [nodes, edges, issues] = read();
  assert.deepEqual(
    [...new Set(issues.map((i) => i[1]))].sort(),
    Array.from({ length: 10 }, (_, i) => "SL" + String(i + 1).padStart(3, "0")),
  );
  assert.ok(
    edges.some(
      ([a, b, m, l]) =>
        nodes[a].n === "alpha" && nodes[b].n === "beta" && m && l === 5,
    ),
  );
  assert.ok(nodes.every((n) => n.tokens > 0));
});
test("duplicate paths collapse and out-of-root links stay unread", (t) => {
  const { root, add, read } = fixture(t),
    other = fixture(t);
  add("x", "one", "[ok](./SKILL.md) [url](https://example.com) cost $HOME");
  other.add("private", "secret");
  fs.symlinkSync(path.join(root, "x"), path.join(root, "alias"), "junction");
  fs.symlinkSync(
    path.join(other.root, "private"),
    path.join(root, "escape"),
    "junction",
  );
  const [N, E, F] = read();
  assert.equal(N.length, 1);
  assert.equal(N[0].n, "one");
  assert.equal(E.length, 0);
  assert.ok(!F.some((i) => i[1] === "SL006"));
});
test("demo CLI JSON and real CLI custom path", (t) => {
  const { root, add } = fixture(t);
  add("x", "example");
  const run = (...a) =>
    JSON.parse(
      execFileSync(process.execPath, ["cli.js", "scan", "--json", ...a]),
    );
  assert.equal(run("--path", root).skills.length, 1);
  assert.ok(run("--demo").skills.length >= 80);
});
test("loopback, session, refresh", async (t) => {
  const { read, add } = fixture(t);
  add("x", "example");
  const { server, url } = await serve(read, 0);
  t.after(() => server.close());
  assert.equal((await fetch(new URL("/", url))).status, 404);
  assert.equal(
    (await fetch(url, { headers: { Origin: "https://example.org" } })).status,
    403,
  );
  assert.equal((await fetch(url)).status, 200);
  assert.match(
    (await fetch(url + "logo.svg")).headers.get("content-type") || "",
    /image\/svg/,
  );
  add("y", "updated");
  assert.match(await (await fetch(url + "data.js")).text(), /updated/);
});
test("inline example links are not files", (t) => {
  const { add, read } = fixture(t);
  add("guide", "guide", "`![](path/img.png)`");
  assert.equal(read()[2].length, 0);
});
test("supports empty directories and same-name path links without guessing text targets", (t) => {
  const { read, add } = fixture(t);
  assert.equal(read()[0].length, 0);
  add("x", "alpha-one", "[go](../y/SKILL.md) $beta-two");
  add("y", "beta-two", "original");
  add("z", "beta-two", "other");
  const [N, E] = read();
  assert.equal(E.length, 1);
  assert.ok(N[E[0][1]].s.endsWith("/y"));
});
test("adjacent scopes, aliases and single file roots", (t) => {
  const { root, add } = fixture(t);
  add("skill", "my-skill", "text");
  const [N] = scan(rootsFor({ path: [root, path.join(root, "skill")] }));
  assert.equal(N.length, 1);
  assert.equal(N[0].aliases.length, 1);
});
test("500 skills preserve distinct IDs, adjacent links and source lines", (t) => {
  const { read, add } = fixture(t);
  for (let k = 0; k < 500; k++)
    add(
      "s" + k,
      "my-skill-" + k,
      k ? "$my-skill-" + (k - 1) : "",
      "Description " + k,
    );
  const [N, E, F] = read();
  assert.equal(N.length, 500);
  assert.equal(E.length, 499);
  assert.equal(F.length, 0);
});
test("names containing dots resolve through explicit skill syntax", (t) => {
  const { read, add } = fixture(t);
  add("a", "alpha", "$tools.pdf");
  add("b", "tools.pdf");
  assert.equal(read()[1].length, 1);
});
