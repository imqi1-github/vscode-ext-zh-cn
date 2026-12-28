'use strict';

// Auto Rename Tag 运行期文案：扩展自身几乎无 UI 字符串（只有输出通道名 "Auto Rename Tag"，
// 语言客户端服务名），主要是打包进来的 vscode-languageclient 通用通知。
// 注意：showErrorMessage 中有一段来自 languageclient 的重试对话框，其 title:"Retry" 与比较 id:"retry" 无关，
// 只改 title 文案。

module.exports = {
    id: 'formulahendry.auto-rename-tag',
    displayName: 'Auto Rename Tag',
    testedVersion: '0.1.10',
    notes: 'Auto Rename Tag 无 l10n / package.nls；清单显示字段用 manifestTexts，packages/extension/dist/extensionMain.js 仅替换内嵌 vscode-languageclient 的通用通知文案（扩展自身无运行期通知/状态栏文案）。',
    edits: {
        'packages/extension/dist/extensionMain.js': [
            ['title:"Retry",id:"retry"', 'title:"重试",id:"retry"'],
            ['this.error("Server initialization failed.",t)', 'this.error("服务器初始化失败。",t)'],
            ['"Starting client failed"', '"启动客户端失败"'],
            ['"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"'],
            ['"Go to output"', '"查看输出"'],
            ['`The ${this.name} server crashed ${this.maxRestartCount+1} times in the last 3 minutes. The server will not be restarted.`', '`${this.name} 服务器在过去 3 分钟内崩溃了 ${this.maxRestartCount+1} 次。服务器将不再重启。`'],
        ],
    },
};
