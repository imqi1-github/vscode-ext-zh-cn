'use strict';

// npm Intellisense 运行期文案（out/src/command-import.js）：
// "npm module" 是 QuickPick 的 description；错误信息本身来自 error 对象。

module.exports = {
    id: 'christian-kohler.npm-intellisense',
    displayName: 'npm Intellisense',
    testedVersion: '1.4.5',
    notes: 'npm Intellisense 无 l10n / package.nls；清单显示字段用 manifestTexts，QuickPick 的 "npm module" 描述用精确片段替换 out/src/command-import.js。',
    edits: {
        'out/src/command-import.js': [
            ["description: 'npm module'", "description: 'npm 模块'"],
        ],
    },
};
