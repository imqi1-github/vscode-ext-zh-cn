'use strict';

// EditorConfig 运行期文案（out/commands/generateEditorConfig.js）。

module.exports = {
    id: 'editorconfig.editorconfig',
    displayName: 'EditorConfig',
    testedVersion: '0.18.2',
    notes: 'EditorConfig 无 l10n / package.nls；清单显示字段用 manifestTexts，out/commands/generateEditorConfig.js 的错误提示用精确片段替换。',
    edits: {
        'out/commands/generateEditorConfig.js': [
            ['"Workspace doesn\'t contain any folders."', '"工作区不包含任何文件夹。"'],
            ["'An .editorconfig file already exists in this workspace.'", "'此工作区中已存在 .editorconfig 文件。'"],
            ['`Could not read EditorConfig template file at ${template}`', '`无法读取 EditorConfig 模板文件：${template}`'],
        ],
    },
};
