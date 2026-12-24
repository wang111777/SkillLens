#!/usr/bin/env node
import { parseArgs } from "node:util";
import { spawn } from "node:child_process";
import { scan, rootsFor } from "./scanner.js";
import { serve } from "./server.js";
import "./web/data.js";
const bool = { type: "boolean" };
async function main() {
  const { values: v, positionals: p } = parseArgs({
    allowPositionals: true,
    options: {
      demo: bool,
      json: bool,
      help: bool,
      "no-open": bool,
      path: { type: "string", multiple: true },
      agent: { type: "string" },
      port: { type: "string" },
    },
  });
  if (v.help) {
    console.log(
      "skillens [scan|doctor] [--path DIR ... | --agent codex|claude | --demo] [--json] [--port N] [--no-open]",
    );
    return;
  }
  if (
    p.length > 1 ||
    (p[0] && !["scan", "doctor"].includes(p[0])) ||
    (v.agent && !["codex", "claude"].includes(v.agent)) ||
    [v.agent, v.path, v.demo].filter(Boolean).length > 1
  )
    throw Error("Invalid options. See skillens --help");
  const read = () => (v.demo ? globalThis.snapshot : scan(rootsFor(v)));
  let first = read();
  if (p.length || v.json) {
    const [skills, edges, issues, date, skipped] = first;
    if (v.json) {
      console.log(JSON.stringify({ skills, edges, issues, date, skipped }));
      return;
    }
    console.log(
      skills.length +
        " skills · " +
        edges.length +
        " references · " +
        issues.length +
        " findings · " +
        skipped.length +
        " skipped",
    );
    if (p[0] === "doctor")
      for (let [i, c, msg, l] of issues)
        console.log(c, skills[i]?.s || "", l ? "L" + l : "", msg);
    return;
  }
  const { url } = await serve(
    () => {
      if (first) {
        let data = first;
        first = null;
        return data;
      }
      return read();
    },
    Number(v.port || 0),
  );
  console.log("SkillLens  " + url + "\nCtrl+C to stop");
  if (!v["no-open"]) {
    let [bin, ...args] =
      process.platform === "win32"
        ? ["rundll32.exe", "url.dll,FileProtocolHandler", url]
        : [process.platform === "darwin" ? "open" : "xdg-open", url];
    spawn(bin, args, { stdio: "ignore" })
      .on("error", () => console.warn("Open the URL above."))
      .unref();
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
