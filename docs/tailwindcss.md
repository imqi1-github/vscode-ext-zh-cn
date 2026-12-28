# Tailwind CSS IntelliSense 扩展汉化探索报告

- 目标扩展：`bradlc.vscode-tailwindcss`（Tailwind CSS IntelliSense）v0.16.0
- 安装位置：`%USERPROFILE%\.vscode\extensions\bradlc.vscode-tailwindcss-0.16.0`
- 规则包：`translations/bradlc.vscode-tailwindcss.json`（由 `scripts/gen-tailwindcss-pack.js` 生成）
- 探索结论：**可以汉化，但没有官方 l10n 资源可注入，需要源码/产物精确替换**。与 TaskDesk 相似（无 Webview、无 `package.nls`、无 `vscode.l10n`），但它的文案分布更广：清单 29 条、`dist/extension.js` 26 处、`dist/tailwindServer.js` 96 处（语言服务诊断、quick fix、补全说明、hover 文档）；另外 `dist/tailwindModeServer.js`（VSCode 内置 CSS 语言服务打包）虽然带了 `.t()` 本地化框架，但打包时从未加载任何 bundle，因此其文案仍保持英文。

## 1. 扩展结构

```
bradlc.vscode-tailwindcss-0.16.0/
  package.json                            12 KB，commands 2 条 + configuration 27 项
  dist/extension.js                       398 KB，扩展宿主入口（含 vscode-languageclient）
  dist/tailwindServer.js                  5.3 MB，Tailwind 语言服务器（含 tailwindcss 引擎）
  dist/tailwindModeServer.js              1.0 MB，CSS 语言服务（vscode-css-languageservice）
  dist/oxide-helper.js                    65 KB，Tailwind Oxide 辅助进程
  syntaxes/ · media/ · tailwindcss.language.configuration.json
```

关键点：

- `package.json` 没有 `l10n`、`package.nls*.json`、`%key%` 占位符；全部界面文案硬编码。
- `dist/extension.js` 没有 `vscode.l10n` 调用，但包含 `vscode-languageclient` 的提示文案和扩展自己写往输出通道的日志。
- `dist/tailwindServer.js` 是 `tailwindcss` v3/v4 引擎 + tailwindcss-intellisense 语言服务的打包产物；所有诊断消息、quick fix 标题、补全说明、hover 文档都硬编码在字符串里。
- `dist/tailwindModeServer.js` 打包了 `vscode-css-languageservice`：它的诊断和补全文案都走 `xxx.t("...")` 的本地化函数，但这个 bundle 从未调用 `config()`/`bv()` 加载任何 `bundle.l10n.json`；`l10n` 配置为空，所以 `.t()` 会直接返回英文原文。要汉化它必须要么在其启动前注入 bundle，要么替换其 `.t()` 函数；风险高于收益（该语言服务只处理 `tailwindcss` 嵌入 CSS 模式，界面里出现机会很少），本次跳过。
- `dist/tailwindServer.js` 中大量字符串属于 `tailwindcss` 引擎的 `console.warn`（配置弃用警告等）或 Babel/PostCSS 内部错误，只有进入开发者终端/输出面板，不在 VS Code UI 中出现；不作修改。
- `dist/oxide-helper.js` 仅有 IPC/扫描协议调试输出，不作修改。

## 2. 规则包覆盖范围

### 2.1 `package.json` 显示字段（29 条，`manifestTexts`）

- `description`
- 2 个命令标题：`Tailwind CSS: Show Output`、`Tailwind CSS: Sort Selection`
- 26 条配置项 `markdownDescription` / `description`（Emmet、includeLanguages、文件排除、类属性/函数、补全/悬停/代码操作/代码透镜/颜色装饰器、validate 与 11 条 lint 规则、experimental.classRegex/configFile、像素换算、inspectPort、trace.server）

`displayName`、`contributes.languages[].aliases`、配置键名、命令 ID、`enablement`、枚举值 `ignore/warning/error` 和 `off/messages/verbose` 保持原样。

### 2.2 `dist/extension.js`（26 条编辑规则）

- 输出通道日志（5 条）：`Locating server…`、`Booting server...`、`Booting CSS server for Tailwind CSS language mode`、`Server was not started...`、`Checking if ... may be Tailwind-related…`
- 排序命令提示（4 条）：`No active Tailwind project found...`（2 处，需同步）、`An unknown error occurred.`、`Couldn’t sort Tailwind classes: ...`
- 语言客户端通知与按钮：`A request has failed...`、`Go to output`（5 处含比较分支，一次替换 count=5）、`Retry`、`Server initialization failed.`、`Client is not running`（3 处）、`Stopping server timed out` / `Stopping the server timed out` / `Stopping server failed`（2 处）、`Notify file events failed.`、`Start failed after configuration change`、`Stop failed after configuration change`、`Workspace diagnostic pull failed.`、`Converting workspace diagnostics failed.`、`Server ... crashed ...`、`connection to server is erroring. Shutting down server.`
- 输出通道名：`Tailwind CSS Language Mode`、`Tailwind CSS IntelliSense`

### 2.3 `dist/tailwindServer.js`（96 条编辑规则）

- 诊断消息（`source:"tailwindcss"` 的诊断）：
  - `cssConflict`：3 条模板 + 列表连接词 `and` / `,`
  - `invalidApply`：6 条 `@apply` 不可用原因
  - `invalidScreen`：2 条（不存在 + 建议）
  - `invalidVariant`：2 条（不存在 + 建议）
  - `deprecatedAtRule`：1 条
  - `invalidTailwindDirective`：5 条（v4 迁移提示、无效值、建议）
  - `recommendedVariantOrder`：1 条
  - `invalidSourceDirective`：5 条
  - `usedBlocklistedClass` / `suggestCanonicalClasses`：2 条
  - `invalidConfigPath`：6 条
  - `theme()` 运行时错误：9 条
  - 配置加载失败警告通知：1 条（`@/tailwindCSS/warn`）
- quick fix 标题：`Extract to new rule`、`Replace with '…'`、`Delete '…'`
- 补全说明：`--value()` / `--modifier()` 参考描述 2 条；`@theme` 选项 `reference/inline/static/default` 的说明 8 条（imported/普通各 4 条；源码拼写 `overriden` 与 `overridden` 均覆盖）；`--value(number)` 等类型说明 12 条
- `@source inline(...)` 体积提示：3 条（`Generates N classes`、`At least X of CSS`、`This may slow down...`）
- hover / 补全文档：21 段 `@tailwind`、`@screen`、`@apply`、`@layer`、`@variants`、`@responsive`、`@config`、`@theme`、`@utility`、`@custom-variant`、`@source`、`@source not`、`@plugin`、`@variant`、`@slot` 说明，以及 21 处 `[Tailwind CSS Documentation](...)` 链接文字

## 3. 陷阱与注意事项

| 位置 | 问题 | 处理 |
| --- | --- | --- |
| `extension.js` 的 `"Go to output"` | 同一条字面量出现 5 次：1 处在语言客户端通知按钮，4 处在 `fe`/`se` 回调里和返回值比较（`=== "Go to output"`） | 用 `count: 5` 一次性替换，保证按钮与比较分支同步；测试断言 5 处全变 |
| `extension.js` 的 `"No active Tailwind project found for file ..."` | 同一模板字符串出现 2 次（直接 throw 与 `no-project` 映射） | 两条编辑分别精确匹配，均替换 |
| `extension.js` 的 `"Client is not running"` | 3 处出现，均为 `new ResponseError(..., "Client is not running")` | `count: 3` 一次替换 |
| `tailwindServer.js` 的 `'`${t}' is not a valid value.` | 同一模板出现 2 次（v4 分支与 v3 分支） | `count: 2` 一次替换 |
| `tailwindServer.js` 的 `'${oH(t)}' does not exist in your theme config.` | 同一模板出现 2 次（找不到父级对象 / 无效段） | `count: 2` 一次替换 |
| `tailwindServer.js` 的 `@theme` 选项说明 | 源码里是 `overriden`（少一个 d），不是 `overridden` | 规则按原文 `overriden` 精确匹配，否则 0 命中 |
| `tailwindServer.js` 的 `@tailwind` hover 文档含 `${e.jit&&ii(e.version,"2.1.99")?"variants":"screens"}` | 该模板带可执行表达式，不能用 `String.raw` 的占位符反斜杠方式写 | 生成器改为单引号 JS 字符串，保留原始 `\${...}` 文本，替换后仍可执行 |
| `tailwindServer.js` 中 `message:` 含反引号/`${...}` | 替换文本必须保留模板插值和反斜杠转义 | 生成器直接以 JS 字符串写入，`patch-cli.js check` 与 `node --check` 双重验证 |
| `tailwindServer.js` 的 `[Tailwind CSS Documentation](` | 文档链接文字出现 21 次 | `count: 21` 一次性替换为 `[Tailwind CSS 文档](` |
| `package.json` 的 `markdownDescription` 含 Markdown 链接与反引号 | 不能用 s.replace 时被转义破坏 | 引擎用自己的 JSON 序列化写回；测试断言 Markdown 链接/反引号保留 |

## 4. 刻意保留英文的内容

- `dist/tailwindModeServer.js`（vscode-css-languageservice）：其本地化函数未加载 bundle，跳过；若后续要汉化，需要注入 `config(...)` 的 bundle 对象或替换 `.t()`。
- `dist/tailwindServer.js` 中 tailwindcss 引擎 `console.warn` / `console.error` 输出、Babel 错误、PostCSS 解析器错误、`uri`/协议字符串、命令 ID、诊断 `code`（`cssConflict` 等）、`data._type`、`className` 等协议字段。
- `dist/extension.js` 中 `vscode-languageclient` 的纯调试日志（`[Info - ...]`、`[Trace - ...]` 前缀和 JSON 协议帧）、配置键名、通知命令 ID。
- 语法高亮（`syntaxes/*.tmLanguage.json`）、语言配置（括号/折叠）、图标。
- 用户数据（类名、配置值、路径、Tailwind 版本号）和终端输出。

## 5. 验证

- `node scripts/patch-cli.js check --pack bradlc.vscode-tailwindcss`：29 条清单文本 + 26 条 `extension.js` + 96 条 `tailwindServer.js` 规则全部匹配。
- 临时副本 + 隔离环境上 `apply` 后 `node --check` 两个产物均语法正确；`package.json` 保持合法 JSON 且协议字段/枚举/命令 ID 未变；`extension.js` 中 `"Go to output"` 5 处全部替换、`tailwindCSS.showOutput` 等 ID 未变；`tailwindServer.js` 诊断 code 数量与原文一致、21 处文档链接全部替换。
- `revert` 后三个文件与原版逐字节一致（测试断言）。
- `node --test test/`：16 项测试全部通过（含 `test/tailwindcss.test.js` 2 项）。

## 6. 后续维护（扩展升级时）

```bash
cd A:\vscode-ext-zh-cn
node scripts/patch-cli.js check --pack bradlc.vscode-tailwindcss
# 若某条规则匹配数不符：对照新版 dist/extension.js 或 dist/tailwindServer.js 修改
# scripts/gen-tailwindcss-pack.js 中的对应条目，然后
node scripts/gen-tailwindcss-pack.js
node --test test/
```

隔离环境安装方式与 Container Tools 相同：把原版扩展打成 VSIX 装进 `.isolated-vscode/extensions`，再 `patch-cli.js apply --dir ...`。

## 7. 其他发现（不涉及汉化但值得知道）

- Tailwind 扩展激活时会启动 3 个 Node 子进程：`tailwindServer.js`（语言服务器）、`tailwindModeServer.js`（CSS 语言模式服务）、`oxide-helper.js`（扫描辅助），全部来自同一扩展目录。改 `package.json` + 两个 dist 文件后，已启动的实例需要重载窗口（或重启扩展宿主）才会重新加载。
