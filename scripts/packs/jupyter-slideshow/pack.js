'use strict';

// Jupyter Slide Show 运行期文案：out/extension-node.js 与 out/extension-web.js 结构相同，分别写规则。

module.exports = {
    id: 'ms-toolsai.vscode-jupyter-slideshow',
    displayName: 'Jupyter Slide Show',
    testedVersion: '0.1.6',
    notes: 'Jupyter Slide Show 无 l10n / package.nls；清单显示字段用 manifestTexts，单元格状态栏幻灯片类型文案用精确片段替换 out/extension-node.js 与 out/extension-web.js。',
    edits: {
        'out/extension-node.js': [
            ['text: `Slide Type: ${slideType}`', 'text: `幻灯片类型：${slideType}`'],
            ['tooltip: `Slide Type: ${slideType}`', 'tooltip: `幻灯片类型：${slideType}`'],
        ],
        'out/extension-web.js': [
            ['text: `Slide Type: ${slideType}`', 'text: `幻灯片类型：${slideType}`'],
            ['tooltip: `Slide Type: ${slideType}`', 'tooltip: `幻灯片类型：${slideType}`'],
        ],
    },
};
