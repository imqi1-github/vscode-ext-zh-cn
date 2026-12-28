'use strict';
// 生成 charliermarsh.ruff 规则包（2026.102.0）。
// Ruff 扩展无 l10n / package.nls 资源（源码仅 2 处 vscode.l10n.t，且无 bundle）。
// 界面文案硬编码在 package.json 与 dist/extension.js，规则包按清单显示字段 + 精确片段替换处理。

const fs = require('fs');
const path = require('path');
const manifestZh = require('./packs/ruff/manifest-zh');

const edits = [];
const add = (find, replace, count = 1) => edits.push({ find, replace, count });

// 调试 / 命令执行失败
add(
    '`Failed to print debug information. Please consider opening an issue at ${u} with steps to reproduce.`',
    '`打印调试信息失败。请考虑在 ${u} 提交包含复现步骤的 issue。`',
);
add(
    "`Failed to execute the command '${t}'. Please consider opening an issue at ${u} with steps to reproduce.`",
    "`执行命令 '${t}' 失败。请考虑在 ${u} 提交包含复现步骤的 issue。`",
);

// Ruff 二进制查找与版本要求
add('"Unexpected error while trying to find the Ruff binary. See the logs for more details."', '"查找 Ruff 二进制文件时发生意外错误。详情请查看日志。"');
add(
    "`Ruff server requires Ruff ${(0,b.versionToString)(b.MINIMUM_NATIVE_SERVER_VERSION)}, but found ${(0,b.versionToString)(u)} at ${a} instead. Please upgrade Ruff or use the bundled executable by clearing '${t}.path' and setting '${t}.importStrategy' to 'useBundled'.`",
    "`Ruff 服务器需要 Ruff ${(0,b.versionToString)(b.MINIMUM_NATIVE_SERVER_VERSION)}，但在 ${a} 处找到的是 ${(0,b.versionToString)(u)}。请升级 Ruff，或清空 '${t}.path' 并将 '${t}.importStrategy' 设为 'useBundled' 以使用捆绑的可执行文件。`",
);

// “Show Logs” 按钮（通知操作 + 错误提示共 2 处）
add('"Show Logs"', '"查看日志"', 2);

// 废弃设置 / 配置兼容性警告
add(
    "\"ruff-lsp is no longer supported. The extension now uses Ruff's native language server. Please remove ruff.nativeServer from your settings. Refer to the [migration guide](https://docs.astral.sh/ruff/editors/migration/) for more information.\"",
    '"不再支持 ruff-lsp。扩展现在使用 Ruff 的原生语言服务器。请从设置中移除 ruff.nativeServer。详情请参阅[迁移指南](https://docs.astral.sh/ruff/editors/migration/)。"',
);
add(
    '`Inline configuration support was added in Ruff ${(0,l.versionToString)(l.INLINE_CONFIGURATION_VERSION)} (current version is ${(0,l.versionToString)(e)}). Please update your Ruff version to use this feature.`',
    '`内联配置支持是在 Ruff ${(0,l.versionToString)(l.INLINE_CONFIGURATION_VERSION)} 中添加的（当前版本为 ${(0,l.versionToString)(e)}）。请更新 Ruff 版本以使用此功能。`',
);
add(
    "`The following code actions in 'notebook.codeActionsOnSave' could lead to unexpected behavior: ${JSON.stringify(i)}. Consider using ${JSON.stringify(i.map(e=>`notebook.${e}`))} instead. For more information, refer to [this FAQ section](https://docs.astral.sh/ruff/faq/#source-code-actions-in-notebooks).`",
    "`'notebook.codeActionsOnSave' 中的以下代码操作可能导致意外行为：${JSON.stringify(i)}。建议改用 ${JSON.stringify(i.map(e=>`notebook.${e}`))}。详情请参阅[此 FAQ 部分](https://docs.astral.sh/ruff/faq/#source-code-actions-in-notebooks)。`",
);
add(
    "`The following code actions in 'notebook.codeActionsOnSave' will lead to unexpected behavior: ${JSON.stringify(r)}. Please use ${JSON.stringify(r.map(e=>`notebook.${e}`))} instead. For more information, refer to [this FAQ section](https://docs.astral.sh/ruff/faq/#source-code-actions-in-notebooks).`",
    "`'notebook.codeActionsOnSave' 中的以下代码操作将导致意外行为：${JSON.stringify(r)}。请改用 ${JSON.stringify(r.map(e=>`notebook.${e}`))}。详情请参阅[此 FAQ 部分](https://docs.astral.sh/ruff/faq/#source-code-actions-in-notebooks)。`",
);
add(
    '"To enable or disable Ruff after changing the `enable` setting, you must restart VS Code."',
    '"更改 `enable` 设置后，必须重启 VS Code 才能启用或禁用 Ruff。"',
);

// Python 环境推荐通知（按钮文本与后续比较一起改）
add(
    'c.window.showInformationMessage(t,"Python Environments","Python").then(e=>{const t="Python Environments"===e?l.PYTHON_ENVIRONMENTS_EXTENSION_ID:"Python"===e?l.PYTHON_EXTENSION_ID:void 0;',
    'c.window.showInformationMessage(t,"Python 环境","Python").then(e=>{const t="Python 环境"===e?l.PYTHON_ENVIRONMENTS_EXTENSION_ID:"Python"===e?l.PYTHON_EXTENSION_ID:void 0;',
);
add(
    '"No Python environment extension is available. Ruff will use a configured, globally installed, or bundled executable. Install the Python Environments or Python extension to load a Ruff binary from the activated Python environment, then reload VS Code. [Learn more](https://github.com/astral-sh/ruff-vscode#requirements)."',
    '"没有可用的 Python 环境扩展。Ruff 将使用配置的、全局安装的或捆绑的可执行文件。安装 Python Environments 或 Python 扩展以从激活的 Python 环境加载 Ruff 二进制文件，然后重新加载 VS Code。[了解更多](https://github.com/astral-sh/ruff-vscode#requirements)。"',
);

// 源码仅 2 处 vscode.l10n.t，且包内没有 l10n bundle。
// 不能直接替换 l10n.t("Open logs") 里的 key：扩展宿主拿转换后的 key 去 bundle 里查，
// 找不到会打警告（Using default string since no string found in i18n bundle that has the key: ...），
// 因此保留英文 key，改用官方机制注入 l10n/bundle.l10n.zh-cn.json（由引擎补上 package.json 的 "l10n"）。
const l10nBundleZhCn = {
    'Server failed to start.': '服务器启动失败。',
    'Open logs': '打开日志',
};

// vscode-languageclient 通用通知（1 处）
add('"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"');
add('"Go to output"', '"查看输出"');
add('"Server initialization failed."', '"服务器初始化失败。"');
add('"Stopping server failed"', '"停止服务器失败"', 3);

const pack = {
    id: 'charliermarsh.ruff',
    displayName: 'Ruff',
    testedVersion: '2026.102.0',
    notes: 'Ruff 无 l10n / package.nls 资源（源码仅两处 vscode.l10n.t，无 bundle）；界面文案硬编码在 package.json 和 dist/extension.js。规则包用 manifestTexts 翻译清单显示字段，用精确片段替换翻译运行期提示（含“Python Environments”按钮文本与比较同步替换）。',
    manifestTexts: manifestZh,
    l10nDir: './l10n',
    l10nBundleZhCn,
    files: {
        'dist/extension.js': { edits },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'charliermarsh.ruff.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath);
console.log('  manifestTexts:', Object.keys(manifestZh).length, '条；extension.js edits:', edits.length, '条');
