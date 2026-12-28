'use strict';
// 生成 usernamehw.errorlens 规则包。
// Error Lens 没有 l10n / package.nls，界面文案硬编码在 package.json 与 dist/extension.js。
// 注意：manifestTexts 由 scripts/packs/errorlens/manifest-zh.js 提供（键为 package.json 英文原文）。

const fs = require('fs');
const path = require('path');
const manifestZh = require('./packs/errorlens/manifest-zh');

const edits = [];
const add = (find, replace, count = 1) => edits.push({ find, replace, count });

// 运行期通知/提示
add('"No active Text Editor."', '"没有活动的文本编辑器。"', 2);
add('"There\'s no problem at the active line."', '"当前行没有发现问题。"', 2);
add('\'Diagnostic has no "source".\'', '\'诊断没有 "来源" 信息。\'', 3);
add('\'Diagnostic has no "code".\'', '\'诊断没有 "代码" 信息。\'', 2);
add('"Show Settings"', '"显示设置"', 1);
add('"Open Setting"', '"打开设置"', 4);
add('"Open Settings UI"', '"打开设置界面"', 1);
add('"Search"', '"搜索"', 1);
add('\'Missing "regex" property\'', '\'缺少 "regex" 属性\'', 1);

// QuickPick / InputBox 标题与占位
add('"Pick workspace folder to include/exclude:"', '"选择要包含/排除的工作区文件夹："', 1);
add('"No opened/picked workspace folder."', '"没有已打开/选择的工作区文件夹。"', 1);
add('`"${o}" is found in multiple files:`', '`"${o}" 在多个文件中找到：`', 1);
add('`${e}: Exclude by message:`', '`${e}：按消息排除：`', 1);

// 工作区排除提示
add('`"${t}" - Added to "errorLens.excludeWorkspaces" (now ignored)`', '`"${t}" - 已添加到 "errorLens.excludeWorkspaces"（现已忽略）`', 1);
add('`"${t}" - Removed from "errorLens.excludeWorkspaces"`', '`"${t}" - 已从 "errorLens.excludeWorkspaces" 移除`', 1);

// 复制 / 排除 / 禁用行后的信息消息
add('`Excluded problem by source+code: "${e}"`', '`已排除问题（来源 + 代码）："${e}"`', 1);
add('`Excluded problem by message: "${e}"`', '`已排除问题（消息）："${e}"`', 1);
add('`Comment not specified for source "${e}"`', '`未为来源 "${e}" 指定注释`', 1);
add('`No linter files specified for source: "${t}".`', '`未为来源 "${t}" 指定 linter 文件。`', 1);
add('`No linter files found that match any of the globs: ${JSON.stringify(l)}.`', '`未找到匹配任何 glob 的 linter 文件：${JSON.stringify(l)}。`', 1);
add('`No linter file with "${o}" found.`', '`未找到包含 "${o}" 的 linter 文件。`', 1);
add('`Counldn\'t find workspace folder for "${e.document.uri.toString()}".`', '`找不到 "${e.document.uri.toString()}" 的工作区文件夹。`', 1);

// 状态栏名称与临时提示
add('"Error Lens: Error icon"', '"Error Lens：错误图标"', 1);
add('"Error Lens: Warning icon"', '"Error Lens：警告图标"', 1);
add('"Error Lens: Message"', '"Error Lens：消息"', 1);
add('"🟩 Copied 🟩"', '"🟩 已复制 🟩"', 2);
add('`Error Lens: inline messages limited to visible lines (${o} lines with problems > errorLens.maxInlineMessages)`', '`Error Lens：内联消息仅限可见行（有问题的行数 ${o} 大于 errorLens.maxInlineMessages）`', 1);
add('"caret moved to another line"', '"光标已移到另一行"', 1);

// 悬停提示中的空值占位
add('"<No source>"', '"<无来源>"', 2);
add('"<No code>"', '"<无代码>"', 1);

// 悬停按钮文案
add('"$(clippy) Copy code"', '"$(clippy) 复制代码"', 1);
add('"Copy problem code into the clipboard."', '"将问题代码复制到剪贴板。"', 1);
add('"$(clippy) Copy message"', '"$(clippy) 复制消息"', 1);
add('"Copy problem message into the clipboard."', '"将问题消息复制到剪贴板。"', 1);
add('"$(exclude) Exclude"', '"$(exclude) 排除"', 1);
add('"Exclude problem from Error Lens by source/code"', '"按来源/代码从 Error Lens 排除问题"', 1);
add('"$(file) Definition"', '"$(file) 定义"', 1);
add('"Open diagnostic definition (linter file)."', '"打开诊断定义（linter 文件）。"', 1);
add('"$(search) Search"', '"$(search) 搜索"', 1);
add('"Open problem in default browser (controlled by `errorLens.searchForProblemQuery` setting)."', '"在默认浏览器中打开问题（由 `errorLens.searchForProblemQuery` 设置控制）。"', 1);
add('"$(arrow-circle-up) Disable line"', '"$(arrow-circle-up) 禁用此行"', 1);
add('"Add comment to disable linter rule for this line."', '"添加注释以禁用此行的 linter 规则。"', 1);
add('"$(book) Docs"', '"$(book) 文档"', 1);
add('"Open diagnostic code or search it in default browser."', '"打开诊断代码或在默认浏览器中搜索。"', 1);

// 未知严重性错误（内部错误，仅保留技术词）
add('`Unknown severity ${String(e)}`', '`未知严重性 ${String(e)}`', 1);

const pack = {
    id: 'usernamehw.errorlens',
    displayName: 'Error Lens',
    testedVersion: '3.30.0',
    notes: 'Error Lens 无 l10n / package.nls；界面文案硬编码在 package.json 与 dist/extension.js。规则包用 manifestTexts 翻译 166 条清单显示字段，用精确片段替换翻译运行期通知/QuickPick/悬停按钮/状态栏名称。',
    manifestTexts: manifestZh,
    files: {
        'dist/extension.js': { edits },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'usernamehw.errorlens.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath);
console.log('  manifestTexts:', Object.keys(manifestZh).length, '条');
console.log('  extension.js edits:', edits.length, '条');
