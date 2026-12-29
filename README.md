# VS Code 扩展汉化器

把已安装的英文 VS Code 扩展界面变成中文的扩展：内置 40 个常见扩展的汉化规则包，一键应用、一键还原。

## 支持的扩展

| 扩展 | 说明 |
| --- | --- |
| TaskDesk | 任务面板 |
| Container Tools | 容器工具 |
| Tailwind CSS IntelliSense | Tailwind 智能提示 |
| Error Lens | 行内错误提示 |
| ESLint | ESLint 集成 |
| Ruff | Python 代码检查/格式化 |
| Prisma | Prisma 语言支持 |
| rust-analyzer | Rust 语言支持 |
| FIM Autocomplete | 行内代码补全 |
| YAML | YAML 语言支持 |
| markdownlint | Markdown 检查 |
| Rainbow CSV | CSV 工具 |
| PHP Intelephense | PHP 智能提示 |
| Live Server | 本地开发服务器 |
| phpfmt | PHP 格式化 |
| MDX | MDX 语言支持 |
| Jupyter Keymap / Notebook Renderers / Cell Tags / Slide Show | Jupyter 小组件 |
| Claude Code AI Commit Message Button | AI 提交信息按钮 |
| Path Intellisense / npm Intellisense | 路径 / 包名补全 |
| CSS Peek / Auto Rename Tag / Auto Close Tag | CSS / 标签辅助 |
| Highlight Matching Tag / Color Highlight | 标签 / 颜色高亮 |
| Image preview / filesize / TODO Highlight | 预览 / 文件大小 / TODO 高亮 |
| Multi Formatter / Trailing Spaces / EditorConfig | 格式化 / 行尾空格 / EditorConfig |
| GitHub Actions | GitHub Actions |
| Data Wrangler / vscode-pets / Markdown All in One | 补齐官方中文的缺口 |
| Docker DX | Docker 开发 |
| Claude Code for VS Code | 扩展宿主侧通知与对话框（不含对话面板，可与“[非官方] Claude Code 汉化包”同时使用） |

## 安装

- 在扩展商店搜索 **VS Code 扩展汉化器** 安装；
- 或下载 `.vsix` 后执行 `code --install-extension <文件>.vsix`；
- 安装后自动生效：界面语言为简体中文（`zh-cn`）时效果最完整。

## 使用

安装并重新加载窗口后，右下角状态栏会出现 **扩展汉化** 按钮，点击可：

- **应用扩展汉化**：为已安装的受支持扩展写入中文界面；
- **重新加载汉化**：从备份还原后重新应用全部规则；
- **还原扩展原版**：把所有已汉化扩展恢复为英文原版；
- **查看汉化状态**：查看每个扩展的安装版本与汉化状态；
- **打开设置 / 重启窗口**。

也可以在命令面板（`Ctrl+Shift+P`）中运行 `扩展汉化: 应用扩展汉化` 等命令。

- **只在手动操作时汉化**：本扩展不会自动汉化。VS Code 启动时、扩展安装或更新后都不会自动应用规则包，需要时请手动执行“应用扩展汉化”；
- 应用后需要**重新加载 VS Code 窗口**才会生效（会弹出提示，点“重新加载窗口”即可）；
- 弹窗只出现在手动操作之后：汉化、重新加载或还原成功时提示一次（附“重新加载窗口”按钮），出错时提示错误。如果操作没有任何变化（例如所有扩展都已是最新汉化、没有可还原的备份），不会弹窗，结果记录在“输出”面板的 **扩展汉化器** 频道里。

## 设置

| 设置 | 默认 | 说明 |
| --- | --- | --- |
| `extZh.showNotifications` | `true` | 手动汉化成功后显示提示（含“重新加载窗口”按钮） |
| `extZh.extensionIds` | `[]` | 只处理这些扩展 ID（例如 `emanuelebartolesi.taskdeck`）；留空则处理全部规则包 |

## 注意事项

- 汉化通过修改已安装扩展的文件实现，修改前会备份为同目录下的 `.bak` 文件，可随时用“还原扩展原版”恢复；
- 扩展更新后旧目录会被新版本替换，汉化随之失效，需要手动重新执行“应用扩展汉化”；
- 界面需为简体中文（`zh-cn`）时，采用官方 l10n 机制的扩展才会加载中文资源；
- 部分由扩展内置语言服务器/原生程序输出的文本（诊断、补全、悬停等）不在汉化范围内；
- 远程开发（Remote / WSL）场景下，规则包需要在远端环境中应用。
- Data Wrangler、vscode-pets、Markdown All in One 自带官方中文，本扩展只补其缺口；扩展更新后若官方补全了翻译，多余的规则会被跳过。
- Claude Code for VS Code 的规则包只处理扩展宿主侧的通知与对话框；对话面板的界面文案请配合“[非官方] Claude Code for VS Code 简体中文汉化包”使用，两者修改的文件不重叠。

## 许可

[MIT](LICENSE)
