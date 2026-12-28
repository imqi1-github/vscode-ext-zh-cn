# Container Tools 扩展汉化探索报告

- 目标扩展：`ms-azuretools.vscode-containers`（微软 Container Tools，原 Docker 扩展并入）v2.5.3
- 安装位置：`%USERPROFILE%\.vscode\extensions\ms-azuretools.vscode-containers-2.5.3`
- 规则包：`translations/ms-azuretools.vscode-containers.json`（由 `scripts/gen-containers-pack.js` 生成）
- 探索结论：**这次走的是 VS Code 官方本地化机制，不需要改源码**。扩展自己声明了 `package.nls.json`（369 个清单文案键）和 595 处 `vscode.l10n.t(...)` 运行时文案调用，但安装包**没有**带任何 `zh-cn` 译文，也没有在 `package.json` 声明 `"l10n"`。补上 `package.nls.zh-cn.json`、`l10n/bundle.l10n.zh-cn.json` 和 `"l10n": "./l10n"` 即可全量汉化。

## 1. 扩展结构

```
ms-azuretools.vscode-containers-2.5.3/
  main.js                       入口，仅转发到 dist/extension.bundle.js
  package.json                  107 KB，367 个 %key% 占位符
  package.nls.json              369 个英文清单文案（%key% -> 英文）
  dist/extension.bundle.js      2.8 MB webpack 打包产物，595 处 .l10n.t("...")（544 条唯一文案）
  dist/extension-telemetry.bundle.js  遥测模块（无 l10n 调用）
  dist/dockerfile-language-server-nodejs/lib/server.js    Dockerfile 语言服务器（无 l10n/字符串表）
  dist/compose-language-service/lib/server.js             Compose 语言服务（无 l10n）
  NOTICE.html / changelog.md / readme.md / resources/    文档与图标
```

关键点：

- 没有 Webview，界面全部是原生的 TreeView、QuickPick、InputBox、Notification 等。
- `package.json` **没有** `"l10n"` 字段，也没有 `l10n/` 目录，所以扩展宿主加载 `vscode.l10n.t()` 时只会返回英文原文，即使语言包是中文。
- 语言包（`ms-ceintl.vscode-language-pack-zh-hans`）里也没有该扩展的翻译（该扩展是独立扩展，不在内置扩展列表里）。
- 两个语言服务器（server.js）是 dockerfile-language-server / compose-language-service 的独立打包，完全不含 `l10n`、`package.nls` 或本地化逻辑，其提示文案不在本次范围内。

## 2. 为什么这次和 TaskDesk 不同

| | TaskDesk | Container Tools |
| --- | --- | --- |
| 清单本地化 | 无 `package.nls.json`，硬编码 | 有 `package.nls.json`（369 条） |
| 运行期本地化 | 无 `l10n`，硬编码 | 595 处 `vscode.l10n.t(...)`（544 条唯一文案） |
| 改动方式 | 改 `out/extension.js` 源码字符串 | 注入官方资源文件 + 补 `l10n` 字段 |
| 风险 | 逻辑耦合多，需要成对替换 | 零源码改动，扩展更新后规则仍适用 |
| 规则包类型 | `files.<jspath>.edits` | `packageNlsZhCn` + `l10nBundleZhCn` |

VS Code 扩展宿主（`extensionHostProcess.js`）的加载逻辑：

- 清单文案：主进程根据界面语言（`appLanguage`）查找扩展根目录的 `package.nls.<locale>.json`，同 key 覆盖 `package.nls.json`。
- 运行期文案：对每个声明了 `l10n` 的扩展，在模块加载前执行 `joinPath(extensionLocation, l10n, \`bundle.l10n.${appLanguage}.json\`)`；若 `appLanguage === 'en'`（默认语言）则跳过加载；**不会**加载 `bundle.l10n.json`。

因此规则包写入：

1. `package.nls.zh-cn.json`：369 条清单文案中文译文；
2. `l10n/bundle.l10n.zh-cn.json`：544 条 `vscode.l10n.t` 文案中文译文（键为英文原文）；
3. `package.json` 补 `"l10n": "./l10n"`（原文件已备份为 `package.json.bak`）。

## 3. 翻译覆盖情况

### 3.1 清单文案（`package.nls.zh-cn.json`，369 条全部翻译）

- 调试器配置（`vscode-containers.debug.*`）
- 任务定义（`vscode-containers.tasks.*`，含 docker-build / docker-run / docker-compose / dotnet-container-sdk）
- 设置项说明（`vscode-containers.config.*`，含 groupBy/sortBy 枚举说明、诊断、模板等）
- 101 个命令标题（`vscode-containers.commands.*`，含容器/映像/网络/卷/注册表/上下文）
- 视图标题（`vscode-containers.views.*`）、工作区信任说明、入门演练（walkthrough）7 步、Copilot 工具描述

### 3.2 运行期文案（`l10n/bundle.l10n.zh-cn.json`，544 条全部翻译）

- 容器/映像/网络/卷/上下文/注册表的增删改查、启停、清理、检查、日志、复制标签等操作
- 确认对话框（`Are you sure you want to remove...?` 等）
- QuickPick/InputBox 占位符与提示（选择 compose 文件、用户名/密码、筛选、分页等）
- 调试配置引导（Dockerfile 生成、端口、平台、Azure 调试、.NET/Python/Node 选项）
- Azure 相关提示（订阅、资源组、存储账户、ACR、部署）
- 状态与错误消息（`Pruning containers...`、`Removed {0} ...`、`Failed to ...` 等）
- 保留占位符 `{0}` `{1}` ... 与快捷图标 `$(plus)` 等原样，生成脚本会校验占位符集合完全一致。

### 3.3 刻意保留英文的内容

- 品牌/产品名：`Docker`、`Docker Compose`、`Docker Hub`、`Podman`、`Nerdctl`、`Finch`、`Azure`、`GitHub`、`Container Tools`、命令前缀等。
- 用户数据与标识符：命令 ID、`when` 条件、配置键名、`groupBy`/`sortBy` 的枚举值（`CreatedTime`、`FullTag` 等）。
- 日志与遥测字段。
- 内置语言服务器（dockerfile-language-server / compose-language-service）的提示文案：未发现本地化机制，不属于本次改动范围。

## 4. 生效条件（重要）

官方 l10n 资源只在**界面语言为 `zh-cn`** 时被加载：

- 共享的日常 VS Code：`~/.vscode/argv.json` 已设置 `"locale": "zh-cn"` 且已安装官方中文语言包，应用规则后重载窗口即可生效。
- 隔离测试环境（`.isolated-vscode/`）：之前没有设置语言和语言包（`languagepacks.json` 为空），需要把官方中文语言包也装进隔离扩展目录，并以 `--locale zh-cn` 启动，否则界面是英文、扩展宿主 `isDefaultLanguage = true`，不会加载 `bundle.l10n.zh-cn.json`。

> 踩坑记录：第一次在隔离环境装中文语言包后立刻启动，界面仍是英文——因为 `languagepacks.json` 是那次启动过程中才生成的，而主进程在启动早期（读 `languagepacks.json` 时文件还不存在）已把 NLS 解析为 `en`，扩展宿主的 `appLanguage` 也跟着是 `en`。**关闭隔离窗口后再启动一次**，主进程才会读到 `languagepacks.json` 并在 `user-data/clp/` 下生成缓存，`state.vscdb` 里视图标题也从 `Extensions | Explorer` 变成 `扩展 | 资源管理器 | 容器`，之后官方 l10n 资源才会全部加载。验证方法：看隔离窗口界面语言是否为中文，或检查 `<user-data>/clp/` 目录是否存在。

## 5. 验证

- `scripts/gen-containers-pack.js` 从已安装扩展的 `package.nls.json` 与 `dist/extension.bundle.js` 的 `.l10n.t(` 调用提取英文键，逐键校验译文：369/369、544/544 无缺失、无多余、无空值、占位符一致。
- 在临时副本上执行 `patch-cli.js apply` → `status` 显示“已汉化”，`package.json` 的 `l10n` 字段为 `./l10n`，`package.nls.zh-cn.json` 与 `l10n/bundle.l10n.zh-cn.json` 内容正确，`package.json.bak` 为原版；`revert` 后恢复原样并删除新建文件及 `.extzh-created` 标记。
- `node --test test/` 包含本次新增的引擎测试（官方资源注入、幂等重打、还原、非法 key 拒绝）以及 `test/containers.test.js`（对真实扩展副本应用并校验）。

## 6. 后续维护（扩展升级时）

```bash
cd A:\vscode-ext-zh-cn
# 扩展升级后，先看新增/变更了哪些英文键：
node scripts/gen-containers-pack.js
# 脚本会报告缺失/多余键并退出非 0；按提示在 scripts/packs/vscode-containers/*.json 补齐译文后重新生成
node scripts/gen-containers-pack.js
node --test test/
# 然后在目标环境 apply 并重载窗口
```

`scripts/gen-containers-pack.js` 会从当前已安装的扩展自动提取英文键和 `vscode.l10n.t` 文案，并把校验通过的译文写成 `translations/ms-azuretools.vscode-containers.json`。
