'use strict';

// Jupyter Cell Tags 运行期文案：out/extension-node.js 与 out/extension-web.js 结构相同，分别写规则。

module.exports = {
    id: 'ms-toolsai.vscode-jupyter-cell-tags',
    displayName: 'Jupyter Cell Tags',
    testedVersion: '0.1.9',
    notes: 'Jupyter Cell Tags 无 l10n / package.nls；清单显示字段用 manifestTexts，单元格状态栏标签与输入框占位符用精确片段替换 out/extension-node.js 与 out/extension-web.js。',
    edits: {
        'out/extension-node.js': [
            ['title: `Remove Tag ${tag}`', 'title: `移除标签 ${tag}`'],
            ["text: '$(plus) Tag',", "text: '$(plus) 标签',"],
            ["tooltip: 'Add Tag',", "tooltip: '添加标签',"],
            ["title: 'Add Tag',", "title: '添加标签',"],
            ["placeHolder: 'Type to create a cell tag'", "placeHolder: '输入以创建单元格标签'"],
        ],
        'out/extension-web.js': [
            ['title: `Remove Tag ${tag}`', 'title: `移除标签 ${tag}`'],
            ["text: '$(plus) Tag',", "text: '$(plus) 标签',"],
            ["tooltip: 'Add Tag',", "tooltip: '添加标签',"],
            ["title: 'Add Tag',", "title: '添加标签',"],
            ["placeHolder: 'Type to create a cell tag'", "placeHolder: '输入以创建单元格标签'"],
        ],
    },
};
