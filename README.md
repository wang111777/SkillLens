<p align="center"><img src="web/logo.svg" width="88" alt=""></p>
<h1 align="center">SkillLens</h1>
<p align="center"><strong>Map your AI skills. Trace links to the source.</strong></p>
<p align="center">A local, read-only explorer for Codex, Claude Code and other SKILL.md libraries.</p>
<p align="center">English · <a href="README.zh-CN.md">简体中文</a>　│　<a href="https://wang111777.github.io/SkillLens/#en"><b>Live demo</b></a> · <a href="#quick-start">Quick start</a> · <a href="#checks">10 checks</a> · <a href="CONTRIBUTING.md">Contribute</a></p>

![SkillLens demo with 96 synthetic skills. Select a node, inspect a missing link and jump to its source line, then export a report.](docs/demo.gif)

[Still image](docs/galaxy.png) · [MIT license](LICENSE) · Node.js 20+ for local scans

**Which skills mention the one you’re about to rename?** Search for its name, select the node, and open an incoming reference. SkillLens shows the exact line in the referring `SKILL.md`. You can also spot two different skills with the same name, compare their files, or find a broken Markdown link before sharing your library.

## Quick start

**Try the demo without installing anything.** [Download the repository ZIP](https://github.com/wang111777/SkillLens/archive/refs/heads/main.zip), extract it, and open [web/index.html](web/index.html) in your browser. The demo contains 96 fictional skills. Select **Diagnostics → SL003** to see the missing link on line 5 of `paper-index`.

**Scan your own library.** Run these commands in the extracted project directory with Node.js 20+ installed.

```sh
npm ci
node cli.js
```

A browser opens on a random loopback port. Refresh to rescan. Press Ctrl+C in the terminal to stop the server. On Windows you can also double-click `Start-SkillLens.cmd` after installing dependencies.

| To… | Run |
|---|---|
| See counts in the terminal | `node cli.js scan` |
| Print findings with source locations | `node cli.js doctor` |
| Scan a specific skill directory | `node cli.js --path ./skills` |
| Combine two local libraries | `node cli.js --path ./a --path ./b` |
| Limit discovery to one agent and shared roots | `node cli.js --agent codex` or `node cli.js --agent claude` |
| Choose the port and print the URL | `node cli.js --no-open --port 4385` |
| Export a **private** machine-readable snapshot | `node cli.js scan --json` |
| Start the synthetic demo | `node cli.js --demo` |

To run the CLI from another project, install from this checkout with `npm install -g .`, change to the project directory and run `skillens`.

## Read the graph

- **Find a skill.** Press `/` to search and Enter to inspect. Drag to pan, scroll to zoom, double-click a node to focus, and press Esc to back out.
- **Check the evidence.** Larger nodes have more incoming mentions. Solid edges indicate a path or marker such as `$skill-name`. Dashed edges indicate a plain name mention. Select **Marked** to hide weaker matches. Click a source excerpt for the highlighted line.
- **Share deliberately.** **Report** exports a PNG without names, file paths or source text. Its shape and counts remain visible. Graph PNG and SVG exports can contain skill names.

Each directed pair keeps one example, preferring marked references. Fenced code blocks are skipped. Name grouping is heuristic. Dynamic references, ambiguous names and complex Markdown can be missed. References do not prove runtime calls. Token counts estimate ASCII characters ÷ 4 plus non-ASCII characters.

## Checks

| ID | What to review |
|---|---|
| SL001 | Identical skill text. Bundled scripts and resources may differ. |
| SL002 | Same name, different content |
| SL003 | Unresolved relative Markdown link inside a selected root |
| SL004 | Invalid YAML front matter |
| SL005 | Missing name or description |
| SL006 | Unresolved `superpowers:` or hyphenated dollar marker |
| SL007 | Cycle among marked references |
| SL008 | Document longer than 15,000 UTF-16 code units |
| SL009 | Description similarity of at least 85% by token-set Jaccard, minimum length 28 |
| SL010 | Broken symlink encountered during discovery |

## Scope and privacy

The scanner checks `.codex/skills`, `.claude/skills` and `.agents/skills` under your home and working directories. Use one source mode at a time. Custom paths replace the defaults and can point at a plugin’s skill directory.

Discovery stops at `SKILL.md` or three directory levels. It skips hidden subdirectories, node_modules, fixtures, testdata and skill files over 2 MiB. Linked targets must stay inside selected roots. Multiple paths to the same real file become aliases.

Scan trusted directories only. SkillLens reads skill text without executing bundled scripts or changing files. Local analysis needs no model, API key or telemetry service. Keep the session URL and JSON private. JSON includes complete skill text. For a public demo, serve only the static `web/` directory.

## Help improve SkillLens

Found a missed reference? A minimal example with two fictional skills and the expected line number makes a useful [contribution](CONTRIBUTING.md). If SkillLens helped you catch a broken link, a GitHub star helps other maintainers find the project.
