'use strict';
// 生成 dbaeumer.vscode-eslint 规则包（v3.0.34）。
// ESLint 无 l10n / package.nls；界面文案硬编码在 package.json 与 client/out/extension.js、
// server/out/eslintServer.js。规则包用 manifestTexts 翻译清单，用精确片段替换翻译运行期提示。

const fs = require('fs');
const path = require('path');

const manifestZh = require('./packs/eslint/manifest-zh');
const clientEdits = [];
const serverEdits = [];
const addClient = (find, replace, count = 1) => clientEdits.push({ find, replace, count });
const addServer = (find, replace, count = 1) => serverEdits.push({ find, replace, count });

// ===== client/out/extension.js =====
addClient('"ESLint settings migration failed. Please see the ESLint output channel for further details"', '"ESLint 设置迁移失败。请查看 ESLint 输出通道了解更多详情"', 1);
addClient('"Open Channel"', '"打开输出通道"', 1);
addClient('"ESLint settings can only be converted if VS Code is opened on a workspace folder."', '"只有在 VS Code 打开工作区文件夹时才能转换 ESLint 设置。"', 1);
addClient('"Pick a folder to convert its settings"', '"选择要转换其设置的文件夹"', 1);
addClient('"ESLint server shut down itself. See \'ESLint\' output channel for details."', '"ESLint 服务器自行关闭。详情请查看 \'ESLint\' 输出通道。"', 1);
addClient('title:"Open Output",id:1', 'title:"打开输出",id:1', 1);
addClient('"Failed to apply ESLint fixes to the document. Please consider opening an issue with steps to reproduce."', '"未能将 ESLint 修复应用到文档。请考虑提交一个包含复现步骤的 issue。"', 1);
addClient('"An ESLint configuration can only be generated if VS Code is opened on a workspace folder."', '"只有在 VS Code 打开工作区文件夹时才能生成 ESLint 配置。"', 1);
addClient('"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"', 1);
addClient('"Go to output"', '"查看输出"', 2);
addClient('{title:"Retry",id:"retry"}', '{title:"重试",id:"retry"}', 1);
addClient('"Server initialization failed."', '"服务器初始化失败。"', 2);
addClient('"The ESLint \'autoFixOnSave\' setting needs to be migrated to the new \'editor.codeActionsOnSave\' setting"', '"ESLint 的 \'autoFixOnSave\' 设置需要迁移到新的 \'editor.codeActionsOnSave\' 设置"', 1);
addClient('"For compatibility reasons the \'autoFixOnSave\' remains and needs to be removed manually."', '"出于兼容性考虑，\'autoFixOnSave\' 仍会保留，需要手动移除。"', 1);
addClient('"Do you want to migrate the setting?"', '"是否迁移该设置？"', 1);
addClient('{id:"yes",title:"Yes"}', '{id:"yes",title:"是"}', 1);
addClient('"Never migrate Settings"', '"从不迁移设置"', 1);
addClient('"Not now"', '"暂不"', 1);
addClient('"Open Readme"', '"打开 Readme"', 1);
addClient('"Open ESLint Output"', '"打开 ESLint 输出"', 1);
addClient('"ESLint server is starting."', '"ESLint 服务器正在启动。"', 1);
addClient('"ESLint server is running."', '"ESLint 服务器正在运行。"', 1);
addClient('"ESLint server stopped."', '"ESLint 服务器已停止。"', 1);
addClient('"ESLint server restarted."', '"ESLint 服务器已重启。"', 2);
addClient('"Starting the server failed."', '"启动服务器失败。"', 2);
addClient('"Restarting client failed"', '"重启客户端失败"', 1);
addClient('"ESLint is not running. By default only TypeScript and JavaScript files are validated. If you want to validate other file types please specify them in the \'eslint.probe\' setting."', '"ESLint 未运行。默认只验证 TypeScript 和 JavaScript 文件。如果要验证其他文件类型，请在 \'eslint.probe\' 设置中指定。"', 1);
addClient('"ESLint is not running because the deprecated setting \'eslint.enable\' is set to false. Remove the setting and use the extension disablement feature."', '"ESLint 未运行，因为已弃用的设置 \'eslint.enable\' 被设为 false。请移除该设置并使用扩展禁用功能。"', 1);
addClient('"The workspace already contains an ESLint configuration file."', '"工作区已包含 ESLint 配置文件。"', 1);
addClient('"All workspace folders already contain an ESLint configuration file."', '"所有工作区文件夹都已包含 ESLint 配置文件。"', 1);
addClient('"ESLint init"', '"ESLint 初始化"', 1);
addClient('`Failed to load the ESLint library for the document ${o.fsPath}. See the output for more information.`', '`未能为文档 ${o.fsPath} 加载 ESLint 库。请查看输出以了解更多信息。`', 2);
addClient('`Failed to load the ESLint library for the document ${o.fsPath}`', '`未能为文档 ${o.fsPath} 加载 ESLint 库`', 2);
addClient('`To use ESLint for single JavaScript file install eslint globally using \'${a[s]}\'.`', '`要为单个 JavaScript 文件使用 ESLint，请全局安装 eslint：\'${a[s]}\'。`', 1);
addClient('"You need to reopen VS Code after installing eslint."', '"安装 eslint 后需要重新打开 VS Code。"', 1);
addClient('`To use ESLint please install eslint by running ${{npm:"npm install eslint",pnpm:"pnpm install eslint",yarn:"yarn add eslint"}[s]} in the workspace folder ${r.name}`', '`要使用 ESLint，请在以下工作区文件夹中运行 ${{npm:"npm install eslint",pnpm:"pnpm install eslint",yarn:"yarn add eslint"}[s]} 来安装 eslint：${r.name}`', 1);
addClient('`or globally using \'${a[s]}\'. You need to reopen the workspace after installing eslint.`', '`或在全局安装：\'${a[s]}\'。安装 eslint 后需要重新打开工作区。`', 1);
addClient('`Alternatively you can disable ESLint for the workspace folder ${r.name} by executing the \'Disable ESLint\' command.`', '`或者，你可以执行 \'Disable ESLint\' 命令来为该工作区文件夹 ${r.name} 禁用 ESLint。`', 1);
addClient('`No ESLint configuration (e.g .eslintrc) found for file: ${i}`', '`未找到文件 ${i} 的 ESLint 配置（例如 .eslintrc）`', 2);
addClient('`File will not be validated. Consider running \'eslint --init\' in the workspace folder ${n.name}`', '`该文件将不会被验证。请考虑在工作区文件夹 ${n.name} 中运行 \'eslint --init\'。`', 1);
addClient('"Alternatively you can disable ESLint by executing the \'Disable ESLint\' command."', '"或者，你可以执行 \'Disable ESLint\' 命令来禁用 ESLint。"', 1);
addClient('"File will not be validated. Alternatively you can disable ESLint by executing the \'Disable ESLint\' command."', '"该文件将不会被验证。或者，你可以执行 \'Disable ESLint\' 命令来禁用 ESLint。"', 1);

// ===== server/out/eslintServer.js =====
addServer('"No ESLint configuration found."', '"未找到 ESLint 配置。"', 1);
addServer('`Failed to load eslint library from ${c}. If you are using ESLint v8.21 or earlier, try upgrading it. For newer versions, try disabling the \'eslint.experimental.useFlatConfig\' setting. See the output panel for more information.`', '`未能从 ${c} 加载 eslint 库。如果你使用的是 ESLint v8.21 或更早版本，请尝试升级。对于较新版本，请尝试禁用 \'eslint.experimental.useFlatConfig\' 设置。详情请查看输出面板。`', 1);
addServer('`Failed to load eslint library from ${c}. See output panel for more information.`', '`未能从 ${c} 加载 eslint 库。详情请查看输出面板。`', 1);
addServer('`The eslint library loaded from ${c} doesn\'t export a FlatESLint class.`', '`从 ${c} 加载的 eslint 库未导出 FlatESLint 类。`', 1);
addServer('`The eslint library loaded from ${c} doesn\'t export neither a CLIEngine nor an ESLint class. You need at least eslint@1.0.0`', '`从 ${c} 加载的 eslint 库既未导出 CLIEngine 也未导出 ESLint 类。你至少需要 eslint@1.0.0`', 1);
addServer('`ESLint version ${u.ESLint.version} supports flat config without experimental opt-in. The \'eslint.experimental.useFlatConfig\' setting can be removed.`', '`ESLint 版本 ${u.ESLint.version} 无需实验性启用即可支持 flat config。可以移除 \'eslint.experimental.useFlatConfig\' 设置。`', 1);
addServer('`ESLint version ${u.ESLint.version} only supports flat configs. The useFlatConfig setting is ignored.`', '`ESLint 版本 ${u.ESLint.version} 仅支持 flat configs。将忽略 useFlatConfig 设置。`', 1);
addServer('`ESLint version ${u.ESLint.version} does not support bulk suppressions via the Node.js API. Upgrade to ESLint >= 10.1 or disable \'eslint.bulkSuppression.enable\'.`', '`ESLint 版本 ${u.ESLint.version} 不支持通过 Node.js API 进行批量抑制。请升级到 ESLint >= 10.1 或禁用 \'eslint.bulkSuppression.enable\'。`', 1);
addServer('`An unknown error occurred while validating document: ${t.uri}`', '`验证文档时发生未知错误：${t.uri}`', 1);

const pack = {
    id: 'dbaeumer.vscode-eslint',
    displayName: 'ESLint',
    testedVersion: '3.0.34',
    notes: 'ESLint 无 l10n / package.nls；界面文案硬编码在 package.json、client/out/extension.js 和 server/out/eslintServer.js。规则包用 manifestTexts 翻译清单，用精确片段替换翻译客户端/服务端运行期提示。第三方 vscode-languageclient 通用错误不翻译。',
    manifestTexts: manifestZh,
    files: {
        'client/out/extension.js': { edits: clientEdits },
        'server/out/eslintServer.js': { edits: serverEdits },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'dbaeumer.vscode-eslint.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath);
console.log('  manifestTexts:', Object.keys(manifestZh).length, '条');
console.log('  client edits:', clientEdits.length, '条，server edits:', serverEdits.length, '条');
