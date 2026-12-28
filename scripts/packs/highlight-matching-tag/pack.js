'use strict';

// Highlight Matching Tag 运行期文案（out/src/*.js，未压缩）。

module.exports = {
    id: 'vincaslt.highlight-matching-tag',
    displayName: 'Highlight Matching Tag',
    testedVersion: '0.11.0',
    notes: 'Highlight Matching Tag 无 l10n / package.nls；清单显示字段用 manifestTexts，状态栏 tooltip 与“未找到匹配标签”提示用精确片段替换 out/src/extension.js 与 out/src/commands.js。',
    edits: {
        'out/src/extension.js': [
            ["status.tooltip = 'Path to tag';", "status.tooltip = '标签路径';"],
        ],
        'out/src/commands.js': [
            ["'No matching tag was found'", "'未找到匹配的标签'", 3],
        ],
    },
};
