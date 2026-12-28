# A/B 档扩展汉化记录

按前面的推荐排名，A 档（#6–#15）与 B 档（#16–#29）共 27 个规则包已完成，均通过测试并在隔离环境（`.isolated-vscode/`）安装应用。

| 档位 | 扩展 | ID | 版本 | 清单文本 | 运行期编辑 |
| --- | --- | --- | --- | --- | --- |
| A6 | FIM Autocomplete | `dkruyt.fim-autocomplete` | 0.4.0 | 109 | 74（`out/extension.js`） |
| A7 | YAML | `redhat.vscode-yaml` | 2.0.0 | 32 | 17（`dist/extension.js`） |
| A8 | markdownlint | `davidanson.vscode-markdownlint` | 0.63.1 | 159 | 16（`bundle.js` 8、`bundle.web.js` 8） |
| A9 | Rainbow CSV | `mechatroner.rainbow-csv` | 3.24.2 | 56 | 72（`extension.js`） |
| A10 | PHP Intelephense | `bmewburn.vscode-intelephense-client` | 1.18.5 | 103 | 13（`lib/extension.js`） |
| A11 | Live Server | `ritwickdey.liveserver` | 5.7.10 | 33 | 36（4 个 `out/src/*.js` + 5 个浏览器侧文件） |
| A12 | phpfmt | `kokororin.vscode-phpfmt` | 1.2.71 | 107 | 13（`dist/extension.js`） |
| A13 | MDX | `unifiedjs.vscode-mdx` | 2.0.3 | 19 | 6（`dist/extension.js`） |
| A14 | Jupyter Keymap | `ms-toolsai.jupyter-keymap` | 1.1.2 | 1 | 0 |
| A14 | Jupyter Notebook Renderers | `ms-toolsai.jupyter-renderers` | 1.3.2025062701 | 5 | 0 |
| A14 | Jupyter Cell Tags | `ms-toolsai.vscode-jupyter-cell-tags` | 0.1.9 | 7 | 10（node/web 各 5） |
| A14 | Jupyter Slide Show | `ms-toolsai.vscode-jupyter-slideshow` | 0.1.6 | 3 | 4（node/web 各 2） |
| A15 | Claude Code AI Commit Message Button | `taltukh.claude-code-ai-commit-message-button` | 0.0.7 | 10 | 9（`out/extension.js`） |
| B16 | Path Intellisense | `christian-kohler.path-intellisense` | 2.10.0 | 11 | 0 |
| B17 | npm Intellisense | `christian-kohler.npm-intellisense` | 1.4.5 | 11 | 1（`out/src/command-import.js`） |
| B18 | CSS Peek | `pranaygp.vscode-css-peek` | 4.5.1 | 11 | 12（`dist/extension.js`、`dist/extension-browser.js`） |
| B19 | Auto Rename Tag | `formulahendry.auto-rename-tag` | 0.1.10 | 3 | 6（`packages/extension/dist/extensionMain.js`） |
| B20 | Auto Close Tag | `formulahendry.auto-close-tag` | 0.5.15 | 11 | 0 |
| B21 | Highlight Matching Tag | `vincaslt.highlight-matching-tag` | 0.11.0 | 30 | 2（`out/src/extension.js`、`out/src/commands.js`） |
| B22 | Color Highlight | `naumovs.color-highlight` | 2.8.0 | 13 | 0 |
| B23 | Image preview | `kisstkondoros.vscode-gutter-preview` | 0.32.2 | 12 | 10（`dist/extension.js`） |
| B24 | filesize | `mkxml.vscode-filesize` | 3.3.0 | 11 | 12（`dist/extension.js`） |
| B25 | TODO Highlight | `wayou.vscode-todo-highlight` | 1.0.5 | 22 | 10（`src/util.js` 5、`dist/web/extension.js` 5） |
| B26 | Multi Formatter | `jota0222.multi-formatter` | 1.6.2 | 5 | 8（`out/formatter.js`） |
| B27 | Trailing Spaces | `shardulm94.trailing-spaces` | 0.4.4 | 18 | 9（`dist/extension.js`） |
| B28 | EditorConfig | `editorconfig.editorconfig` | 0.18.2 | 6 | 3（`out/commands/generateEditorConfig.js`） |
| B29 | GitHub Actions | `github.vscode-github-actions` | 0.32.3 | 35 | 76（node/web 各 38） |

合计 27 个规则包，清单文本 **843** 条、运行期编辑规则 **419** 条。

## 实现方式

27 个扩展均无 `package.nls` / 官方 l10n 资源可注入（YAML 自带的 `dist/l10n/bundle.l10n.zh-cn.json` 已含 60 条 yaml-language-server 校验/补全文案，原样保留，不重复覆盖），因此统一采用：

1. **manifestTexts**：由 `scripts/lib/manifest-index.js` 按 `lib/engine.js` 的 `DISPLAY_FIELDS` 白名单顺序采集 `package.json` 中的显示字符串（`description`、commands `title`/`category`、configuration `description`/`markdownDescription`/`enumDescriptions`/`deprecationMessage`、views `name`、viewsWelcome `contents`、`colors[].description`、`notebookRenderer[].displayName`、`walkthroughs` 等）。
2. **译文源按索引对齐**：`scripts/packs/<key>/en.json`（英文数组快照）+ `scripts/packs/<key>/zh.js`（同位中文数组），生成器校验数量一致、生成 `translations/<id>.json`。
3. **files.<相对路径>.edits**：对运行期 JS 产物做精确子串替换，每条规则用 `count` 精确约束命中次数（默认 1），任何一条不匹配则整包失败不写入。

### 生成器与维护

新增的通用生成器 `scripts/gen-ab-pack.js` 与构建库 `scripts/lib/pack-builder.js`：

```bash
# 生成全部 A/B 档规则包
node scripts/gen-ab-pack.js
# 生成指定规则包
node scripts/gen-ab-pack.js fim-autocomplete rainbow-csv github-actions
# 查看每个包：清单条数、运行期规则条数、涉及文件数
```

规则定义在 `scripts/packs/<key>/pack.js`（`id` / `displayName` / `testedVersion` / `notes` / `edits`），
译文在 `scripts/packs/<key>/{en.json,zh.js}`。

## 各扩展要点与已知不翻译项

### A 档

- **FIM Autocomplete**（`out/extension.js`，单文件 19MB，含 core/llm 等第三方依赖）
  - 清单：109 条（description、`fim.provider` 的 60+ 枚举说明、全部设置项 `markdownDescription`、13 条命令标题）。
  - 运行期：模型选择 QuickPick/InputBox（`Autocomplete model — 1/3: provider` 等）、`Keep it`/`Pick another` 按钮、状态栏 tooltip 与右键菜单标签（`$(circle-slash) Disable autocomplete` 等，显示与比较各 2 处）、`Autocomplete Error`、`Show logs`/`View Logs`/`Retry`、Ollama/Lemonade 安装引导按钮、输出通道与完成统计标签。
  - 边界：`label: "Local"` 仅替换 QuickPick 分隔符处（源码里设备类型数组 `["Unknown","NoRoot","Removable","Local","Network",...]` 中的同名字符串未动）。
  - 不翻译：第三方 LLM SDK 的日志/报错文本、模型名、`fim.*` 设置 key。
- **YAML**（`dist/extension.js`；`dist/l10n/bundle.l10n.zh-cn.json` 原样保留）
  - 清单：32 条。
  - 运行期：遥测加入提示（`Accept`/`Deny` 按钮与 `"Accept"===s` 比较同步替换为“接受”）、大纲符号上限提示（`Ok`/`Open Settings`/`Don't Show Again`）、不兼容扩展提示、读取文件失败、自定义 schema 加载失败、推荐扩展的 `Install`/`Never`/`Later` 与 `Installing...`/`Successfully installed...`、语言服务器崩溃提示，以及内嵌 `vscode-languageclient` 的 `A request has failed...`/`Go to output`/`Server initialization failed.`/`Stopping server failed`（2）/`Client is not running`（3）/`Retry`。
  - 不翻译：yaml-language-server 自身的 60 条校验文案（已有官方中文 l10n），`dist/extension-web.js` 未处理（当前桌面端使用 `dist/extension.js`；如需 web 版可参照 `docs/tailwindcss.md` 的做法补充）。
- **markdownlint**（`bundle.js` 与 `bundle.web.js` 两套同名常量）
  - 清单：159 条（4 个命令、全部 MD001–MD060 规则配置项描述与枚举说明、`config` schema 属性、`focusMode` 等）。
  - 运行期：Code Action 标题（`More information about `、`Fix this violation of `、`Fix all violations of `、` in the document`、`Fix all supported ... violations...`、`Details about configuring ... rules`）、工作区检查任务标题（`Lint all Markdown files in the workspace with ...`）、输出日志前缀/异常信息。两个 bundle 变量名不同（`bundle.js` 用 `Ip/Lp/Op/Np/Gp/Up/$p/Kp`，`bundle.web.js` 用 `Th/Lh/Ih/Rh/Ph/Uh/qh/zh`），规则分别匹配。
  - 不翻译：MD001… 规则代码、diagnostics 的 `source` 字段（`markdownlint`）、markdownlint 规则自身输出的消息（位于 `markdownlint-cli2` 依赖）。
- **Rainbow CSV**（`extension.js`，非压缩）
  - 清单：56 条（25 个命令、21 项配置、3 个 color、enumDescriptions）。
  - 运行期：72 条，覆盖 `showErrorMessage`/`showWarningMessage`/`showInformationMessage`、`report_progress` 进度提示、`showInputBox` 提示与校验、状态栏按钮 tooltip、Webview 面板标题（`Choose CSV Dialect`）、`RBQL warning:` 前缀、复制成功/失败提示、对齐/收缩/转到列错误等。
  - 不翻译：状态栏按钮 `text` 字面量 `'Rainbow On'`/`'Rainbow Off'`（既显示又用于语言模式切换内部比较，未动）、命令 ID、RBQL 引擎内部报错。
  - 注意：部分字面量在源码中为单引号、部分是双引号、部分是模板字符串，规则中逐一按源码原样匹配（`pack.js` 用 `sq()`/`dq()` 辅助生成，避免引号写错）。
- **PHP Intelephense**（`lib/extension.js`）
  - 清单：103 条（3 个命令、75 项配置说明、enumDescriptions）。
  - 运行期：许可证密钥输入框 prompt/校验、激活成功/失败提示、版本更新提示（`Open`/`Dismiss` 按钮，`Open` 通过 `let i="Open"` 变量同步替换）、`Retry`、`Server initialization failed.`、`Stopping server failed`（2）、`A request has failed...`、`Go to output`、`Client is not running`（3）。
  - 不翻译：intelephense 语言服务器（`node_modules/intelephense`）的诊断/补全文案。
- **Live Server**（`out/src/appModel.js`、`StatusbarUi.js`、`workspaceResolver.js`、`announcement/index.js`，以及浏览器侧的 `node_modules/` 文件）
  - 清单：33 条。
  - 运行期（扩展侧）：“启动/停止/端口占用/工作区错误”通知、状态栏文本与 tooltip（`$(broadcast) Go Live`→`$(broadcast) 启动 Live`、`Click to run live server` 等）、工作区选择占位符、公告 `Show Details`。
  - 浏览器侧：启动 Live Server 后打开的是自带的目录列表页，文案来自 `node_modules/live-server/injected.html`（注入的 live-reload 脚本日志 `Live reload enabled.`、WebSocket 不支持提示、注入注释）、`node_modules/live-server/index.js`（`Redirecting to `、HTTP 认证 realm `Please authorize`）、`node_modules/serve-index/public/directory.html`（`listing directory` 标题、搜索框 `Search`）、`node_modules/serve-index/index.js`（表头 `Name`/`Size`/`Modified`）、`node_modules/finalhandler/index.js`（404 页 `Cannot GET ...` 与 `Error` 标题）。
  - 同步替换：`'I understand, Don\'t show again'` 与 `'Don\'t show again'` 参与 `choice === donotShowMsg` 比较，全部出现位置一起替换（2 处）。
- **phpfmt**（`dist/extension.js`）
  - 清单：107 条（10 个命令、全部设置项及 230 个 enumDescriptions）。
  - 运行期：配置写入 QuickPick（`Global`/`Workspace` 按钮与 `targetResult === "Global"` 比较、`Enable`/`Disable`/`Current`/`All` 与比较各 2–4 处同步替换为中文）、`Where to update settings.json?`、配置更新成功/失败提示、`Format failed`、状态栏错误文案、`Getting transformation output`。
  - 不翻译：phpfmt 格式化输出、PHP 错误/日志。
- **MDX**（`dist/extension.js`，仅内嵌 vscode-languageclient 通用通知）
  - 清单：19 条。
  - 运行期：该打包版本使用模板字符串字面量，规则按实际字面量匹配（`title:\`Retry\``、`this.error(\`Server initialization failed.\`,t)`、`this.error(\`Stopping server failed\`,e,!1)`（3）、`ErrorCodes.ConnectionInactive,\`Client is not running\``（3）、`\`A request has failed...\``、`\`Go to output\``）。
  - 不翻译：MDX 语言服务器（`dist/mdx-language-server.js`）的诊断文本。
- **Jupyter Keymap / Notebook Renderers**：纯清单包（1 条 / 5 条），无运行期文案。
- **Jupyter Cell Tags**（`out/extension-node.js` 与 `out/extension-web.js`）：清单 7 条；运行期 10 条（`Remove Tag ${tag}`、`Add Tag`、`$(plus) Tag`、`Type to create a cell tag`）。
- **Jupyter Slide Show**（两个 bundle）：清单 3 条；运行期 4 条（`Slide Type: ${slideType}` 文本与 tooltip）。
- **Claude Code AI Commit Message Button**（`out/extension.js`）：清单 10 条；运行期 9 条（`Git extension not available`、`No Git repository found`、`Select repository`、`Generating commit message...`、`Commit message set for ...!`、`Error: ...` 以及未捕获的 `No changes found (staged or unstaged)`、`Unable to generate commit message`、`Failed to generate commit message: ...`）。
  - 不翻译：发给 Claude 的英文 prompt 文本（`write me a commit message for the ...` 等）与提交格式模板（它们决定生成的提交信息风格，翻译会改变模型输出）。

### B 档

- **JSON/纯清单包（无运行期文案）**：Path Intellisense（11 条）、Auto Close Tag（11 条）、Color Highlight（13 条）。
- **npm Intellisense**：清单 11 条 + `description: 'npm module'` → `'npm 模块'`。
- **CSS Peek**：清单 11 条；`dist/extension.js` 与 `dist/extension-browser.js` 仅内嵌 languageclient 通知（6 条/文件）。
- **Auto Rename Tag**：清单 3 条；`packages/extension/dist/extensionMain.js` 仅内嵌 languageclient 通知（6 条）。
- **Highlight Matching Tag**：清单 30 条 + 状态栏 tooltip `Path to tag` → `标签路径` + `No matching tag was found`（3 处）。
- **Image preview**：清单 12 条 + hover Markdown 的 `Reveal in Side Bar`/`Open Containing Folder` 链接文字 + languageclient 通知（10 条）。
- **filesize**：清单 11 条 + 状态栏 tooltip（2 处）、`Raw:`/`| Gz:`/`| Br:` 前缀、详情面板表头（`Size`/`Raw size`/`Gzipped`/`Brotli`/`Mime type`/`Created`/`Changed`）、`No file information available for this context!`。
- **TODO Highlight**：清单 22 条；`src/util.js`（`List annotations`、`No files found`、`No results`、` Searching...`、` result(s) found`）与 `dist/web/extension.js`（web 版压缩串）同步。
- **Multi Formatter**：清单 5 条 + `out/formatter.js` 输出日志/错误（8 条）。
- **Trailing Spaces**：清单 18 条 + 状态栏删除提示模板、`No trailing spaces to delete!`、日志前缀/消息（9 条）。注意压缩产物里 `Trailing Spaces` 出现 2 处，仅改了 `setPrefix` 参数（另外 1 处是 `activate` 日志里通过 `logger.setPrefix` 拼接，不需再改）；`'Trailing Spaces'` 字符串字面量仅 2 处且都已被规则覆盖。
- **EditorConfig**：清单 6 条 + `out/commands/generateEditorConfig.js` 的 3 条错误提示。
- **GitHub Actions**：清单 35 条（24 个命令、5 个视图、viewsWelcome 3 条）；`dist/extension-node.js` 与 `dist/extension-web.js` 各 38 条（登录/刷新通知、视图树节点与空状态、QuickPick/InputBox 提示、调试作业提示、删除确认等）。
  - 不翻译：GitHub API 返回的错误消息（动态）、工作流名称、`github-actions.*` 命令 ID。

## 验证

- `node --test test/`：45 项测试全部通过（新增 `test/ab-tier.test.js` 24 项）。每个扩展测试做：清单显示字段全覆盖校验（`collectManifestStrings` 的每条都在 `manifestTexts`）→ 临时副本试算 → 应用 → `node --check` 所有被改 JS → 关键字段断言 → 幂等重打 → 还原逐字节一致。
- 隔离环境：先用 `scripts/repack-ext-vsix.js` 把共享目录的 27 个原版扩展重新打包为最小 VSIX，再用 `code --user-data-dir ... --extensions-dir ... --install-extension` 装入 `.isolated-vscode/extensions/`，最后通过引擎 `applyPack` 逐个应用（27/27 成功）。共享 `~/.vscode/extensions/` 未改动。
- 说明：`scripts/repack-ext-vsix.js` 是新增的辅助脚本，仅用于把共享目录里的扩展原样复制进隔离环境。

## 维护

```bash
node scripts/gen-ab-pack.js                 # 生成全部 27 个 A/B 档规则包
node scripts/gen-ab-pack.js fim-autocomplete # 只生成指定包
node scripts/patch-cli.js check              # 校验全部规则包（共享扩展目录）
node --test test/                            # 运行全部测试
node scripts/build-vsix.js                   # 重新打包汉化器 VSIX
```

扩展升级后：先跑 `node scripts/patch-cli.js check --pack <id>` 查看哪些规则不匹配；补充/调整 `scripts/packs/<key>/pack.js` 中的精确片段或重新生成 `en.json`（`collectManifestStrings(当前 package.json)`）并同步 `zh.js`。
