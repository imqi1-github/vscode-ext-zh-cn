'use strict';

// CSS Peek 运行期文案：扩展自身无运行期通知（主要依赖语言客户端），
// 仅替换 dist/extension.js 与 dist/extension-browser.js 中内嵌 vscode-languageclient 的通用通知。

module.exports = {
    id: 'pranaygp.vscode-css-peek',
    displayName: 'CSS Peek',
    testedVersion: '4.5.1',
    notes: 'CSS Peek 无 l10n / package.nls；清单显示字段用 manifestTexts，dist/extension.js 与 dist/extension-browser.js 仅替换内嵌 vscode-languageclient 的通用通知文案。',
    edits: {
        'dist/extension.js': [
            ['"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"'],
            ['"Go to output"', '"查看输出"'],
            ['"Server initialization failed."', '"服务器初始化失败。"'],
            ['"Stopping server failed"', '"停止服务器失败"', 2],
            ['"Client is not running"', '"客户端未运行"', 3],
            ['title:"Retry",id:"retry"', 'title:"重试",id:"retry"'],
        ],
        'dist/extension-browser.js': [
            ['"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"'],
            ['"Go to output"', '"查看输出"'],
            ['"Server initialization failed."', '"服务器初始化失败。"'],
            ['"Stopping server failed"', '"停止服务器失败"', 2],
            ['"Client is not running"', '"客户端未运行"', 3],
            ['title:"Retry",id:"retry"', 'title:"重试",id:"retry"'],
        ],
    },
};
