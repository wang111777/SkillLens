# Contributing to SkillLens

Issues in English or Chinese are welcome. 欢迎用中文或英文提交问题。

For a missed or incorrect link, include the SkillLens version, OS, Node.js version, two **fictional** SKILL.md files, the expected reference line and what the tool showed. Remove personal paths and source text from screenshots. Never upload scan JSON or a session URL.

报告漏检或误报时，请提供版本、操作系统、Node.js 版本、两个虚构的 SKILL.md 文件、预期行号及实际结果。截图请遮挡私人信息，勿上传扫描 JSON 或本地会话链接。

## Development

1. Run `npm ci` and `npm test` with Node.js 20+.
2. For a scanner change, add a regression case in `test/core.test.js`. Keep examples synthetic.
3. For a UI change, run `node cli.js --demo`. Check the graph, keyboard navigation, source lines and report in both languages at desktop and mobile widths.
4. Run `npm test` and `npm pack --dry-run`. Describe the change, test results and known limits in the pull request.

The JSON snapshot uses zero-based skill indices. Each edge contains source, target, marker flag and one-based source line. Findings contain skill index, rule ID, detail, line and related skill index. A negative index indicates no associated skill.
