# S 档扩展汉化记录

按上一轮排名，S 档 5 个扩展均已完成规则包、测试，并已在隔离环境（`.isolated-vscode/`）安装应用：

| 顺序 | 扩展 | ID | 版本 | 规则包 |
| --- | --- | --- | --- | --- |
| 1 | Error Lens | `usernamehw.errorlens` | 3.30.0 | `translations/usernamehw.errorlens.json` |
| 2 | ESLint | `dbaeumer.vscode-eslint` | 3.0.34 | `translations/dbaeumer.vscode-eslint.json` |
| 3 | Ruff | `charliermarsh.ruff` | 2026.102.0 | `translations/charliermarsh.ruff.json` |
| 4 | Prisma | `prisma.prisma` | 31.13.0 | `translations/prisma.prisma.json` |
| 5 | rust-analyzer | `rust-lang.rust-analyzer` | 0.3.3162 | `translations/rust-lang.rust-analyzer.json` |

五个扩展均无 `l10n` / `package.nls` 资源（Ruff 源码里仅有 2 处 `vscode.l10n.t` 且无 bundle），因此全部采用 **manifestTexts + 精确片段替换** 的方式；引擎同步扩充了 `DISPLAY_FIELDS`（新增 `displayName`、`userDescription`、`deprecationMessage`、`markdownDeprecationMessage`、`altText`）。

## 各扩展要点

### Error Lens（166→170 条清单文本 + 45 条 runtime 编辑）
- 生成器：`scripts/gen-errorlens-pack.js`，译文源：`scripts/packs/errorlens/manifest-zh.js`
- 清单：commands、configuration（含 `enumDescriptions`）、`contributes.colors` 的描述全部翻译；description 额外补译。
- 运行期：`"No active Text Editor."`（2）、`"There's no problem at the active line."`（2）、`'Diagnostic has no "source"/"code".'`（3/2）、`"Show Settings"`/`"Open Setting"`（1/4）/`"Open Settings UI"`/`"Search"`（注意 `"Search"` 与 `"Open Setting"` 在同一条提示流程中被比较，必须同步）、状态栏名称、悬停按钮（`$(clippy) 复制代码` 等）、`"<No source>"`/`"<No code>"`、`"🟩 Copied 🟩"` 等。
- 已知不翻译：`console` 日志、`errorLens.*` 设置 key、`SAME_LINE` 控制字面量、严重性协议值 `error/warning/info/hint`。

### ESLint（67 条清单文本 + client 42 条 + server 9 条）
- 生成器：`scripts/gen-eslint-pack.js`，译文源：`scripts/packs/eslint/manifest-zh.js`
- 清单：description、6 个命令标题、40+ 项配置说明与 `deprecationMessage`。
- 客户端：设置迁移提示及按钮（`Yes`/`Never migrate Settings`/`Open Readme`/`Not now`）、服务器状态信息、`Failed to load the ESLint library...` 系列（含 `Go to output` 按钮与比较 2 处）、`No ESLint configuration found` 等。
- 服务端 `server/out/eslintServer.js`：库加载失败、flat config 版本提示、未知错误等 9 条。
- 已知不翻译：内置 `vscode-languageclient` 的通用错误（与扩展界面关系不大）、ESLint 规则名/代码。

### Ruff（47 条清单文本 + 16 条 runtime 编辑 + 2 条官方 l10n）
- 生成器：`scripts/gen-ruff-pack.js`，译文源：`scripts/packs/ruff/manifest-zh.js`
- 清单：description、7 个命令标题、28 项配置说明（含 `enumDescriptions`）与 `deprecationMessage`。
- 运行期：调试命令错误、二进制查找/版本要求提示、`ruff-lsp is no longer supported...`、内联配置/notebook 配置警告、重启提示、Python 环境推荐通知（`"Python Environments"` 按钮文本与 `===` 比较同步替换为 `"Python 环境"`）、languageclient 通知（`Show Logs` → `查看日志` 2 处）；`l10n.t("Server failed to start.")`/`l10n.t("Open logs")` 保留英文 key 不改源码，而是注入官方 `l10n/bundle.l10n.zh-cn.json`（`服务器启动失败。`/`打开日志`）并由引擎补 `package.json` 的 `"l10n": "./l10n"`（直接改 key 会触发扩展宿主 `Using default string since no string found in i18n bundle` 警告）。
- 已知不翻译：Ruff 语言服务器（`ruff server` 子进程）的诊断消息——它们在 `ruff` 可执行文件内部生成，不在扩展 JS 中。

### Prisma（51 条清单文本 + 103 条 runtime 编辑）
- 生成器：`scripts/gen-prisma-pack.js`，译文源：`scripts/packs/prisma/manifest-zh.js`
- 清单：description、27 个命令标题、6 个配置说明、`views.prismaActivitybar` 两个视图名、6 个 `languageModelTools` 的 displayName/userDescription/参数说明。
- 运行期：语言服务器崩溃/初始化失败、Prisma CLI 自动安装与缺失警告、Prisma 6/7 工作区固定提示（`Pin this workspace to Prisma 6`/`Unpin...`/`Do not ask me again` 按钮文本与比较成对替换）、删除确认对话框（`Delete`/`Cancel` 按钮与 `=== "Delete"` 同步，共 4 处）、输入框/QuickPick 占位符、连接字符串详情、各类进度与成功消息。
- 注意：`Delete`/`Cancel`/`Yes`/`Sign in now` 等短词出现多次且参与相等判断，规则用 `count` 精确约束并同步替换。
- 已知不翻译：内嵌 Prisma 语言服务器（`dist/language-server`、`prisma6-language-server`）的 LSP 诊断/补全文案；它们由 Prisma 引擎返回英文。

### rust-analyzer（453 条唯一清单文本 / 672 处 + 65 条 runtime 编辑）
- 生成器：`scripts/gen-rust-analyzer-pack.js`
- 译文源：`scripts/packs/rust-analyzer/en.json`（英文快照）+ `zh-1.js`~`zh-4.js`（按索引对齐的译文），`manifest-zh.js` 合并并校验数量一致。
- 清单：description、47 条命令标题与 category、220 项配置项（markdownDescription/description/enumDescriptions）、walkthrough 标题/步骤与正文、semanticToken 样式说明等，共 672 处显示文本。
- 运行期 `out/main.js`：状态栏 tooltip、服务器启停/重载提示、无法提供二进制的说明、新建 Cargo 项目流程（选择类型、父文件夹、打开方式按钮与 `===` 比较同步替换）、工作区未关联文件提示（`Yes`/`No`/`Don't show this again` 按钮与 `case "No"`/`case "Yes"` 分支同步替换）、rust-toolchain 提示、测试更新确认（`Update Now`/`Update (and Don't ask again)` 与比较同步）、`Server is stopped`、`Open Extension Logs`（2 处）、languageclient 通知（`Go to output`、`Client is not running` 3 处等）。
- 已知不翻译：`server/rust-analyzer.exe` 产生的诊断、悬停、补全、CodeLens 文案（Rust 二进制内建）；`rustc`/`cargo` 输出。

## 验证

- `node --test test/`：21 项测试全部通过，其中 `test/s-tier.test.js` 对每个扩展做临时副本试算 → 应用 → `node --check` 语法检查 → 关键字段断言 → 幂等重打 → 还原逐字节一致。
- 隔离环境已安装 5 个扩展的原版 VSIX（装之前从共享扩展打包），再通过 `patch-cli.js apply --dir` 应用规则包；`node --check` 全部通过；隔离窗口重启后扩展宿主日志显示 4 个扩展已激活（Prisma 按需在打开 `.prisma` 文件时激活），状态栏/视图名中出现中文（`扩展 | 引用 | TaskDeck | 容器 | Prisma | ...`）。
- 共享 `~/.vscode/extensions/` 未改动。

## 维护

```bash
node scripts/gen-errorlens-pack.js
node scripts/gen-eslint-pack.js
node scripts/gen-ruff-pack.js
node scripts/gen-prisma-pack.js
node scripts/gen-rust-analyzer-pack.js
node scripts/patch-cli.js check
node --test test/
```

扩展升级后先跑对应 `check`，按报错调整生成器中的精确片段或译文源。
