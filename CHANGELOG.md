# Changelog

## 0.1.1

- **行为变更：不再自动汉化。** 移除启动时与扩展安装/更新后的自动应用，以及对应的 `extZh.autoApplyOnStartup`、`extZh.autoApplyOnUpdate` 两项设置。汉化、重新加载和还原都只在手动执行命令时进行。
- **弹窗更少。** 只在手动操作后弹窗：成功时提示一次（附“重新加载窗口”按钮），出错时提示错误。操作没有任何变化时（已是最新汉化、没有可还原的备份、没有规则包）不再弹窗，结果写入“输出”面板的“扩展汉化器”频道。
- **不翻译任务匹配器的标识符。** `problemMatchers` / `problemPatterns` 的 `name`（例如 rust-analyzer 的 `$rustc`）是 `tasks.json` 中引用的标识符，引擎与清单采集工具现在都会跳过它们。
- rust-analyzer 规则包更新到 0.3.3170：补上新增的“Rust Dependencies”视图名，原有的 65 条运行期规则在新版本中仍然全部匹配。
- 修复测试：测试会改动运行者真实安装的扩展。各测试现在都从原版副本开始，并且不再读取真实的扩展目录。

- 新增 5 个扩展的汉化规则包（共 40 个）：
  - Data Wrangler、vscode-pets、Markdown All in One：补齐官方中文的缺口；
  - Docker DX；
  - Claude Code for VS Code（仅扩展宿主侧的通知与对话框，可与“[非官方] Claude Code 汉化包”同时使用）。
- 修复：规则包涉及的文件若本身不产生改动，状态会被误判为“部分汉化”；
- 修复：规则包同时包含清单译文和 `package.json` 片段规则时，清单译文会丢失且不报错。

## 0.1.0

首个版本。

- 通用第三方 VS Code 扩展汉化器：规则包放在 `translations/<扩展id>.json`，应用时精确替换清单显示字段与源码/产物片段，或注入官方 `package.nls.zh-cn.json` / `l10n/bundle.l10n.zh-cn.json` 资源；
- 修改前备份 `.bak`，新建文件写 `.extzh-created` 标记，支持一键还原与幂等重打；
- 启动时自动应用未应用的规则包，扩展安装/更新后自动重打；
- 状态栏 `扩展汉化` 按钮与命令面板命令：应用 / 重新加载汉化 / 还原原版 / 查看状态 / 打开设置；
- 内置 35 个扩展规则包：
  - TaskDesk、Container Tools、Tailwind CSS IntelliSense；
  - S 档：Error Lens、ESLint、Ruff、Prisma、rust-analyzer；
  - A 档：FIM Autocomplete、YAML、markdownlint、Rainbow CSV、PHP Intelephense、Live Server、phpfmt、MDX、Jupyter Keymap / Notebook Renderers / Cell Tags / Slide Show、Claude Code AI Commit Message Button；
  - B 档：Path Intellisense、npm Intellisense、CSS Peek、Auto Rename Tag、Auto Close Tag、Highlight Matching Tag、Color Highlight、Image preview、filesize、TODO Highlight、Multi Formatter、Trailing Spaces、EditorConfig、GitHub Actions。
