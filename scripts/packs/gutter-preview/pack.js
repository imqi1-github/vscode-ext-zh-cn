'use strict';

// Image preview 运行期文案：悬停预览中的两个链接 + 内嵌 vscode-languageclient 的通用通知。

module.exports = {
    id: 'kisstkondoros.vscode-gutter-preview',
    displayName: 'Image preview',
    testedVersion: '0.32.2',
    notes: 'Image preview 无 l10n / package.nls；清单显示字段用 manifestTexts，dist/extension.js 替换悬停预览链接（Reveal in Side Bar / Open Containing Folder）与内嵌 vscode-languageclient 的通用通知文案。',
    edits: {
        'dist/extension.js': [
            ['[Reveal in Side Bar]', '[在侧边栏中显示]'],
            ['"Reveal in Side Bar"', '"在侧边栏中显示"'],
            ['[Open Containing Folder]', '[打开所在文件夹]'],
            ['"Open Containing Folder"', '"打开所在文件夹"'],
            ['"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"'],
            ['"Go to output"', '"查看输出"'],
            ['"Server initialization failed."', '"服务器初始化失败。"'],
            ['`Stopping server failed`', '`停止服务器失败`', 2],
            ['`Client is not running`', '`客户端未运行`', 3],
            ['{ title: "Retry", id: "retry" }', '{ title: "重试", id: "retry" }'],
        ],
    },
};
