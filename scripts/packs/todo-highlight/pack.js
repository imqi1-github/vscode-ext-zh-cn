'use strict';

// TODO Highlight 运行期文案（src/*.js 与 dist/web/extension.js 压缩版）。
// 状态栏 tooltip、输出通道名称与 "No results" 等。

module.exports = {
    id: 'wayou.vscode-todo-highlight',
    displayName: 'TODO Highlight',
    testedVersion: '1.0.5',
    notes: 'TODO Highlight 无 l10n / package.nls；清单显示字段用 manifestTexts，状态栏 tooltip/搜索结果与输出面板名称用精确片段替换 src/util.js、dist/web/extension.js。',
    edits: {
        'src/util.js': [
            ["'List annotations'", "'列出注解'"],
            ["'No files found'", "'未找到文件'"],
            ["'No results'", "'没有结果'"],
            ["` Searching...`", "` 正在搜索……`"],
            ["' result(s) found'", "' 个结果'"],
        ],
        'dist/web/extension.js': [
            ['"No results"', '"没有结果"'],
            ['"No files found"', '"未找到文件"'],
            ['"List annotations"', '"列出注解"'],
            ['" result(s) found"', '" 个结果"'],
            ['" Searching..."', '" 正在搜索……"'],
        ],
    },
};
