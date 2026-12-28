# 补缺档扩展汉化记录

本档处理“官方已自带中文但不完整”或“文案很少”的 5 个扩展。与 S/A/B 档不同，前三个扩展**不改 JS 里的官方逻辑**，只是把译文合并进扩展已有的 `package.nls.zh-cn.json` / `l10n/bundle.l10n.zh-cn.json`，因此扩展更新后规则失配的可能性更低。

| 扩展 | ID | 版本 | 清单 nls | l10n | 运行期编辑 |
| --- | --- | --- | --- | --- | --- | --- |
| Data Wrangler | `ms-toolsai.datawrangler` | 1.24.3 | 补 27 条 | 补 8 条 | Webview 字符串表 511 条（8 个 Webview bundle 各 519 处，`extension.js` 与 `extension.web.bundle.js` 各 327 处） |
| vscode-pets | `tonybaloney.vscode-pets` | 1.37.0 | 补 20 条 + 修正 1 条错译 | — | 0 |
| Markdown All in One | `yzhang.markdown-all-in-one` | 3.6.3 | 补 6 条 | — | 7（`dist/node/main.js`） |
| Docker DX | `docker.docker` | 0.19.2 | — | — | 清单 25 条 + `package.json` 片段 1 条（2 处）+ `dist/extension.js` 10 条 |
| Claude Code for VS Code | `anthropic.claude-code` | 2.1.358 | — | — | 53（`extension.js`） |

## 引擎的两处修复

做本档时发现并修复了 `lib/engine.js` 的两个问题（`test/fill-tier.test.js` 有回归测试）：

1. **“已汉化”判定误报为“部分汉化”**。原判定要求规则包涉及的**每个**文件都有 `.bak` 或新建标记。但规则对某些文件本来就不产生改动（例如扩展的 `package.json` 已有 `"l10n": "./l10n"` 且规则没有清单译文），引擎不会为它建备份，于是永远只能判为“部分汉化”。现在只检查规则**会改动**的文件（判断依据是“原版 → 补丁结果”是否有差异）。
2. **规则包同时含 `manifestTexts` 和 `files["package.json"]` 时，清单翻译静默丢失**。原先 `package.json` 只能有一种处理计划，后登记的片段规则会覆盖清单翻译，且不报错。现在片段规则在清单显示字段翻译**之后**应用。

## 各扩展要点

### Data Wrangler（`scripts/gen-datawrangler-pack.js`）

- **清单**：官方 `package.nls.zh-cn.json` 缺 27 条（输出查看器、列见解、默认筛选模式等新增设置），译文源 `package-nls.zh-cn.json`。
- **l10n**：官方 `l10n/bundle.l10n.zh-cn.json` 共 715 条，其中 8 条英文原文未译（`Data viewer`、`Error details`、`Reload VS Code` 等），译文源 `l10n.zh-cn.json`。英文全量清单取自官方伪本地化包 `bundle.l10n.qps-ploc.json`。
- **Webview 字符串表**：Data Wrangler 的界面（表格表头菜单、筛选/排序面板、操作列表、统计摘要）**不走 l10n**，文案是打包在 bundle 里的字符串表（`OperationRename:"Rename column"` 这种形式）。同一张表被完整复制到每个 Webview bundle 中，所以一份译文可以应用到所有 bundle。
  - 译文源：`webview-en.json`（从 bundle 导出的英文表，517 条）+ `webview-zh-1.json` ~ `webview-zh-3.json`（分片译文，511 条）。
  - 生成器对每个 bundle、每个键**实测**命中次数并写入规则的 `count`，不假设各文件一致。
  - 键名有包含关系（`OperationSortAscending` 是 `HeaderContextMenuGridOperationSortAscending` 的后缀），因此查找片段带上前导分隔符（`{` 或 `,`），避免子串误匹配。
  - 同一文案用于多个 UI 位置时（如 `TargetDisabledIndexColumn` 出现 2 处），合并为一条规则并写实际命中数。
  - 有意不译：`True` / `False`（同时是单元格里的数据值）、CSS 前缀、键盘码等 6 项。
- 验证：`node --check` 全部 10 个 bundle 通过。

### vscode-pets（`scripts/gen-vscode-pets-pack.js`）

- 官方 `package.nls.zh-cn.json` 缺 20 条：新增的猫咪毛色（虎斑、玳瑁、三花、重点色等）、`Monkey` 类型、`Library` 主题。
- 顺带修正 1 处官方错译：`vscode-pets.petType.cat` “小猫座” → “猫”。其余 76 条官方译文原样保留。
- **有意不处理 l10n**：官方 `l10n/bundle.l10n.zh-cn.json` 另缺 19 个键（`brown_tabby` 等小写 ID），但扩展的 JS 里没有找到对应的 `l10n.t` 调用，注入后不会被使用。

### Markdown All in One（`scripts/gen-markdown-all-in-one-pack.js`）

- 官方 `package.nls.zh-cn.json` 缺 6 条：粗体/斜体/删除线/任务列表切换命令，以及 `pureHtml`、`showActionButtons` 两个设置项。
- 运行期 7 条（扩展没有 l10n）：弃用设置提示、`omittedFromToc` 的 3 条配置校验、批量打印时的输出文件夹提示与路径错误、导入 Zola Slug 失败。

### Docker DX（`scripts/gen-docker-dx-pack.js`）

- 清单 25 条显示字段（`en.json` + `zh.js` 按索引对齐，生成器校验 `en.json` 与当前清单完全一致）。
- `debuggers[].label` 与 `configurationSnippets[].label`（“运行和调试”里显示的类型名）不在引擎的显示字段白名单里，用 `package.json` 片段规则翻译；`type: "dockerfile"` 等协议字段不动。
- 运行期只翻译 Docker 未运行时的 3 条通知、3 个按钮和输出通道名。
- 按钮 `"Don't show again"` / `"Open Docker Desktop"` / `"Install Docker Desktop"` 同时用于显示和 `===` 比较，显示处与比较处一并替换。
- **有意不译**：`"Connection to server got closed..."` 等 5 条（既写日志又用于比较来识别错误类型）、`vscode-languageclient` 内部错误、`"Sign-in enforcement is enabled"`（用于匹配 Docker 命令的 stderr）、按钮的 `id: "retry"`。

### Claude Code for VS Code（`scripts/gen-claude-code-pack.js`）

- **只改 `extension.js`**（扩展宿主侧：通知、模态对话框、QuickPick、输入框提示），共 53 条规则。
- **`package.json` 与 `webview/index.js` 不在本规则包范围内**：这两处的界面文案由另一款扩展“[非官方] Claude Code for VS Code 简体中文汉化包”（`zstings.claude-code-zhcn`）覆盖。两款工具修改的文件不重叠，可以同时使用。
- 9 个按钮文字同时用于显示和 `===` 比较（`"Open"`、`"Allow"`、`"Execute"`、`"End call"` 等），必须同步替换，否则按钮显示中文但点击无效。测试断言每个按钮字面量恰好出现 2 次。
- **有意不译**：命令 ID、`console`/输出日志、按钮的内部 `id`、发往 Claude 的文本。

## 维护

```bash
node scripts/gen-datawrangler-pack.js
node scripts/gen-vscode-pets-pack.js
node scripts/gen-markdown-all-in-one-pack.js
node scripts/gen-docker-dx-pack.js
node scripts/gen-claude-code-pack.js
node scripts/patch-cli.js check
node --test test/fill-tier.test.js
```

扩展更新后先跑对应的生成脚本或 `node scripts/patch-cli.js check --pack <id>`，按报错调整译文源或规则。
