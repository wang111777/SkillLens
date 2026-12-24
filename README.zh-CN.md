<p align="center"><img src="web/logo.svg" width="88" alt=""></p>
<h1 align="center">SkillLens</h1>
<p align="center"><strong>一张图看清谁引用了谁，点一下回到原文。</strong></p>
<p align="center">面向 Codex、Claude Code 和其他 SKILL.md 技能库的本地只读分析工具。</p>
<p align="center"><a href="README.md">English</a> · 简体中文　│　<a href="https://wang111777.github.io/SkillLens/#zh"><b>在线体验</b></a> · <a href="#快速开始">快速开始</a> · <a href="#十条诊断规则">诊断规则</a> · <a href="CONTRIBUTING.md">参与贡献</a></p>

![用 96 个虚构技能演示如何选择节点、检查失效链接、定位原文并生成报告](docs/demo.gif)

[查看静态截图](docs/galaxy.png) · [MIT 许可证](LICENSE) · 本机扫描需要 Node.js 20 或更高版本

**准备给一个技能改名，想知道哪些文件也得跟着改？** 搜索这个技能，点开节点，查看谁提到了它。点击引用片段，就能跳到对应的 `SKILL.md` 原文行。你也可以比较两个同名技能的内容，或者在分享技能库之前检查失效链接。

## 快速开始

**免安装体验**　[下载仓库 ZIP](https://github.com/wang111777/SkillLens/archive/refs/heads/main.zip) 并解压，双击 [web/index.html](web/index.html)。演示库里有 96 个虚构技能。点击「诊断」中的 SL003，就能看到 `paper-index` 第 5 行失效的文件链接。

**扫描本机**　安装 Node.js 20 或更高版本，在解压后的项目目录运行以下命令。

```sh
npm ci
node cli.js
```

浏览器会自动打开本机页面。点击刷新即可重新扫描，终端按 Ctrl+C 停止服务。Windows 安装依赖后也可双击 `Start-SkillLens.cmd`。

| 你想做什么 | 命令 |
|---|---|
| 在终端查看数量 | `node cli.js scan` |
| 输出诊断明细与来源 | `node cli.js doctor` |
| 只扫描指定目录 | `node cli.js --path ./skills` |
| 合并两个技能目录 | `node cli.js --path ./a --path ./b` |
| 只看某个工具及其共享目录 | `node cli.js --agent codex` 或 `node cli.js --agent claude` |
| 指定端口，只打印地址 | `node cli.js --no-open --port 4385` |
| 导出含完整正文的私有数据 | `node cli.js scan --json` |
| 启动虚构演示库 | `node cli.js --demo` |

如果需要在其他项目里使用，在本仓库运行 `npm install -g .`，再切换到目标项目目录执行 `skillens`。

## 如何读图

- **定位技能**　按 `/` 搜索，Enter 打开详情。拖动画布平移，滚轮缩放，双击节点聚焦，Esc 返回。
- **核对引用**　节点越大，提到它的技能越多。实线表示路径或 `$skill-name` 等标记，虚线表示普通名称提及。点击「仅带标记」过滤弱关联，点击片段查看原文高亮。
- **分享报告**　「生成报告」导出的 PNG 隐去技能名、路径和正文，仍保留关系结构和统计数字。直接导出图谱的 PNG 或 SVG 可能包含技能名。

每对有向关系保留一条证据，优先取带标记的引用。扫描会跳过围栏代码块。分组依据名称推测，动态引用、同名歧义和复杂 Markdown 可能漏检。提及关系不能证明实际调用。Token 数按 ASCII 字符数除以四，再加非 ASCII 字符数估算。

## 十条诊断规则

| 编号 | 建议核对的内容 |
|---|---|
| SL001 | 技能文本相同，附属脚本和资源仍可能不同 |
| SL002 | 名称相同、内容不同 |
| SL003 | 所选目录范围内无法解析的相对 Markdown 链接 |
| SL004 | YAML 头部格式错误 |
| SL005 | 缺少名称或描述 |
| SL006 | 无法解析的 `superpowers:` 引用或带连字符的美元标记 |
| SL007 | 带标记引用形成循环 |
| SL008 | 文档超过 15,000 个 UTF-16 单元 |
| SL009 | 描述长度均至少 28，词项集合的 Jaccard 相似度至少 85% |
| SL010 | 扫描时发现失效符号链接 |

## 扫描范围和隐私

默认检查用户主目录和当前工作目录下的 `.codex/skills`、`.claude/skills` 和 `.agents/skills`。每次选择一种来源模式。自定义路径会替代默认目录，也可用于指定插件技能目录。

扫描最多深入三层，遇到 `SKILL.md` 即停止向下查找。跳过隐藏子目录、node_modules、fixtures、testdata 及超过 2 MiB 的技能文件。链接目标须位于选定范围内，指向同一真实文件的路径会合并为别名。

仅扫描可信目录。SkillLens 只读技能文本，不执行附属脚本，不修改配置。本地分析无需模型或 API Key，不发送遥测。请妥善保管会话地址和 JSON，后者包含完整技能正文。公开部署演示时只需托管静态 `web/` 目录。

## 参与贡献

遇到漏检？欢迎用两个虚构技能和预期行号提交[最小复现示例](CONTRIBUTING.md)。如果 SkillLens 帮你找到了失效引用，欢迎在 GitHub 点亮 Star，让更多技能维护者发现它。
