# TaskDeck 扩展汉化探索报告

- 目标扩展：`emanuelebartolesi.taskdeck`（TaskDeck）v0.17.0
- 安装位置：`%USERPROFILE%\.vscode\extensions\emanuelebartolesi.taskdeck-0.17.0`
- 规则包：`translations/emanuelebartolesi.taskdeck.json`（由 `scripts/gen-taskdesk-pack.js` 生成）
- 探索结论：**可以汉化，但不能照搬 Claude Code 的纯文本替换思路**。TaskDesk 没有 Webview，也没有 `vscode.l10n` / `package.nls`；全部界面文案硬编码在已编译的 `out/extension.js` 里，而且有一部分字符串同时充当“显示文本”和“逻辑判断键”。直接按英文做全局替换会把侧边栏分组、来源回查和删除确认等逻辑改坏。

## 1. 为什么官方 l10n 机制用不上

`vscode-zh-custom` 的第三方补丁只支持两种官方机制：

1. `package.nls.json` / `package.nls.<locale>.json`（扩展清单文案）
2. `vscode.l10n.t()` + `l10n/bundle.l10n.<locale>.json`（运行期文案）

检查 TaskDeck 的安装目录：

```
.github/  .vsixmanifest  changelog.md  img/  LICENSE.txt
node_modules/jsonc-parser  out/extension.js  package.json  readme.md
```

- 没有 `package.nls*.json`，`package.json` 里也没有 `%key%` 占位符。
- 没有 `l10n/` 目录，`package.json` 没有 `"l10n"` 字段，源码里也没有任何 `vscode.l10n` 调用。
- 没有 Webview / HTML / JSON 语言文件，界面全部由 `TreeView`、`QuickPick`、`InputBox`、`StatusBarItem` 和通知消息组成。
- `out/extension.js` 是 `tsc` 编译产物（2038 行，未压缩），约 66 处编辑即可覆盖全部展示文案。

因此只能走 Claude Code 汉化包那种“改已安装扩展文件”的路线；但 TaskDesk 的字符串与逻辑耦合更紧，需要**按上下文精确替换 + 必要时注入显示辅助函数**。

## 2. 界面文案分布

### 2.1 扩展清单 `package.json`（23 处显示字段）

- `description`（扩展页描述）
- `contributes.views.taskdeck[].name`：`Tasks`
- `contributes.commands[].title`：20 条 `TaskDeck: ...` 命令标题（命令 ID 不变）
- `contributes.configuration.properties["taskdeck.excludeSources"].description`：配置说明

保留原样的：`displayName`、活动栏标题 `TaskDeck`（品牌名）、`configuration.title` `TaskDeck`、`command` / `when` / `icon` / `group` / `enum` 等协议字段。

处理方式与 Claude Code 汉化包的设置面板一致：解析 `package.json`，只遍历白名单显示字段（`title`、`name`、`description`、`enumDescriptions` 等），按英文原文精确查表替换，不碰协议字段，保留原缩进和换行风格。

### 2.2 `out/extension.js` 运行期文案（66 条编辑规则）

| 位置（原版行号） | 文案示例 | 处理 |
| --- | --- | --- |
| 分组标签 704–773 | `Running`、`Task Sequences`、`Favorites`、`Pinned`、`Recent`、`npm scripts`、`Ant targets` | 精确替换，并同步比较分支（见第 3 节） |
| 仓库/包分组 350、948、966 | `Global`、`Workspace`、`Root package` | 精确替换显示值 |
| 任务节点 tooltip/description 236–247、369、814–815、884、904–915、978–990 | `Source:`、`Folder:`、`Workspace:`、`Package manager:`、`Started ...`、`Runs tasks in order:`、`N tasks` | 改模板文案；来源名走注入的显示映射函数 |
| 历史状态 1108–1121 | `Succeeded`、`Failed (exit N)`、`Stopped`、`Running`、`Interrupted`、`Completed`、`Xm Ys` | 只改 `statusLabel` 和时长显示，不改状态码 |
| 状态栏 1373、1394–1395、1413 | `Run:`、`N tasks running`、`Running:`、`exit code` | 模板改写；状态码经 `taskdeckStatusText` 映射 |
| QuickPick 1436–1986 | 终端选择、序列选择、主任务列表的分节标题/占位符/描述/`Workspace:` | 模板与字面量替换、来源名映射 |
| InputBox 1660–1661、1753–1754 | 序列命名、筛选提示 | 替换 |
| 通知/错误消息 426、1474–2014 | `Select one or more tasks...`、`No tasks found`、`Failed to ...` 等 | 替换模板文案 |

## 3. 不能直接全局替换的陷阱

| 陷阱 | 原版位置 | 直接替换的后果 | 本规则包的处理 |
| --- | --- | --- | --- |
| 分组标签同时是分支判断键 | 创建：728、735、742、757、769；判断：`element.label === 'Favorites'` 等 856–895；QuickPick 分节复用同名字面量 1875–1954 | 只改创建处，展开分组时 `getChildren` 全部落入 `else` 分支（来源回查），收藏/最近/Ant 等分组内容错乱或为空 | 这 5 个标签的三个出现位置（创建、比较、QuickPick 分节）全部一致替换，每条规则强制 `count: 3`；测试用 mock `vscode` 真实调用 `getChildren` 验证 |
| 来源显示名与内部 `source` 双向映射 | `getSourceDisplayName` 996–1010、`getSourceFromDisplayName` 1012–1025、`getSourceIcon` 1027–1038 | `'Workspace': 'Workspace'` 既是键又是值；全局替换会把内部 source 值也改成中文，导致 `t.source === this.getSourceFromDisplayName(element.label)`、`t.source === 'npm script'`、图标映射 `'Workspace': 'workspace-trusted'` 失效 | 注入 `taskdeckSourceLabel` / `taskdeckSourceFromLabel`（内部英文 source ↔ 中文显示名），两个函数改为委托；`iconMap` 保持原英文键；状态栏/描述/QuickPick 里展示 `task.source` 的地方统一走 `taskdeckSourceLabel` |
| 删除确认按钮文本参与相等判断 | 1686–1687：`showWarningMessage(..., 'Delete')` 与 `if (confirmation === 'Delete')` | 只改按钮文本，确认按钮点击后永远不生效 | 同一条字面量规则 `'Delete' → '删除'` 强制 `count: 2`，两处一起改 |
| 历史状态码小写值被持久化 | 1107、1190–1270：`'running'` / `'completed'` / `'succeeded'` / `'failed'` / `'terminated'` / `'interrupted'` | 改掉状态码会破坏 `globalState` 里历史记录的恢复、排序和状态栏逻辑 | 只翻译 `formatHistoryEntry` 的展示分支；状态码原样保留；状态栏提示用 `taskdeckStatusText` 映射展示 |
| 任务来源协议值 | `task.source === 'npm script'`、`'ant'`、`'npm'` 在 366、411、778、1931–1933 等处参与过滤/分类 | 替换后 npm 脚本与 Ant 目标不会被识别、分组或排除 | 协议比较全部保持英文；仅展示点位调用 `taskdeckSourceLabel` |
| 任务标识/持久化字段 | `createStableTaskId` 用 `task.source + task.name + definition`；收藏、固定、历史以任务 ID 存储 | 改到 name/source 会让已保存的收藏/固定/历史对不上 | 不动任务名、source、contextValue（`favoriteTask` 等）、命令 ID、`taskdeck.*` state key |
| 注入辅助函数的位置 | 文件顶部 `const NO_REPOSITORY_KEY = 'global';` | 注入代码若格式错会破坏整个 bundle | 在常量后追加三个纯函数（无外部依赖）；补丁后 `node --check` 校验语法 |

### 刻意不翻译的边界

- `Default: ${antTarget.name}`（606 行）：这个字符串被当作 Ant 默认任务的 `vscode.Task` 名称，会进入 `task.name` → `createStableTaskId` 的任务 ID，也会影响用户已保存的收藏/固定/历史以及终端名匹配，属于逻辑耦合项，保留原样。若以后要做，需要同时处理任务 ID 迁移或只在树节点显示时覆盖 label。
- 用户工作区的任务名、脚本名、文件夹名、包路径、Ant target 名属于用户数据，不翻译。
- `console.log` / `console.error` 日志属于开发者信息，不翻译。
- 右键菜单/命令面板里的命令标题来自 `package.json`，已翻译；图标、快捷键、`when` 条件未改动。
- 时间/日期格式由 `toLocaleString()` 按系统区域设置输出，未硬编码。

## 4. 规则包工作方式

`translations/emanuelebartolesi.taskdeck.json`：

```jsonc
{
  "id": "emanuelebartolesi.taskdeck",
  "testedVersion": "0.17.0",
  "manifestTexts": { "英文原文": "中文译文", ... },
  "files": {
    "out/extension.js": {
      "edits": [
        { "find": "精确的源码片段", "replace": "替换后片段", "count": 1 }
      ]
    }
  }
}
```

补丁引擎（`lib/engine.js`）的几个关键约束：

1. **精确匹配 + 次数校验**：每条编辑必须命中 `count` 指定次数（默认 1），多一处或少一处都会报错。
2. **整包原子性**：先把所有文件在内存中试算；任一规则或文件失败就整包中止，不写任何文件、不建备份。
3. **备份**：首次修改前把原文件复制为 `<文件>.bak`；之后重打始终以 `.bak` 为底重新计算，因此译文修改后重打会同步更新，不会叠加替换；`.bak` 存在即视为已汉化。
4. **版本漂移保护**：`testedVersion` 仅作提示；扩展升级后若源码结构变化导致某条 `count` 不匹配，应用会失败并给出“第 N 条规则匹配 x 处，预期 y 处”，不会留下半汉化文件。

## 5. 验证结果

所有验证都在 TaskDesk 的**临时副本**上进行，未改动本机已安装的 TaskDesk 文件。

- `node --test test/`：9 项测试全部通过。
  - `test/engine.test.js`：清单白名单替换、协议字段保留、试算不写盘、应用/幂等重打/换译文重打、按字节还原、规则不匹配时整包中止。
  - `test/taskdesk.test.js`：对真实 TaskDesk 0.17.0 副本试算（23 个清单字段 + 66 条编辑全部匹配）→ 应用 → `node --check` 语法检查 → 静态断言逻辑耦合项成对替换与协议字段保留 → 用 mock `vscode` **实际加载改后扩展代码**，调用 `TaskTreeProvider.getChildren` 验证：
    - 根分组显示为 `任务序列 / 收藏 / 已固定 / 最近 / npm 脚本 / Ant 目标 / 工作区`；
    - `收藏`、`已固定`、`最近`、`npm 脚本`、`Ant 目标` 分组能正确展开出子项（证明 `element.label` 分支仍命中）；
    - 来源名 `工作区 ↔ Workspace`、`进程 ↔ process` 等双向回查正确；
    - 序列、运行中、最近历史、npm 脚本、Ant 目标和工具提示都是中文；
    - 还原后 `package.json` 与 `out/extension.js` 与原版逐字节一致。
- `node scripts/patch-cli.js status` / `check`：在已安装的 TaskDesk 上只读校验通过（未汉化、规则全部匹配）。
- `patch-cli.js apply/revert --dir <副本>`：应用后状态显示已汉化，还原后与原文件 `cmp` 逐字节一致。
- 残留英文扫描：`out/extension.js` 中剩余英文均为协议常量、内部 command title、日志或刻意保留的 `Default:` 前缀。

## 6. 扩展到其他扩展时的经验

1. 先找官方机制：有 `package.nls` / `l10n` / Webview i18n 文件时优先走官方资源文件或 `vscode-zh-custom` 的方式，改源码是最后手段。
2. 区分三类字符串：
   - 纯显示：tooltip、notification、占位符、标题，可放心替换；
   - 双用途：既显示又参与比较/持久化（TaskDesk 的分组标签、来源名、`Delete` 按钮），必须成对处理或注入映射函数；
   - 纯协议：command ID、context key、state key、状态码、source 名，不能动。
3. 对编译产物（未压缩的 `tsc` 输出）用“精确片段 + 计数校验”最稳；压缩混淆的 bundle 需要 AST 定位（参考 Claude Code 汉化包的 SWC 提取器）或运行时注入，不要盲替换。
4. 每次应用前试算、失败整包回滚，升级后宁可报错也不要留下半汉化。
5. 必须实际跑一遍改后的扩展逻辑（至少用 mock 跑核心 provider），比只看 diff 可靠得多。

## 7. 后续维护（TaskDeck 升级时）

```bash
cd A:\vscode-ext-zh-cn
node scripts/patch-cli.js check --pack emanuelebartolesi.taskdeck
# 若报某条规则匹配数不符：对照新版 out/extension.js 修改 scripts/gen-taskdesk-pack.js
node scripts/gen-taskdesk-pack.js
node --test test/
```

修改 `testedVersion` 并在 `test/taskdesk.test.js` 对应更新版本假设；确认后执行 `apply` 或在 VS Code 中运行“扩展汉化: 应用扩展汉化”，再重新加载窗口。
