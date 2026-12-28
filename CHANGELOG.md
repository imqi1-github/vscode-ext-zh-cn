# Changelog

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
