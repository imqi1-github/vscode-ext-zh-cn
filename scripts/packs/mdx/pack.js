'use strict';

// MDX 运行期文案：扩展自身无运行期通知，仅内嵌 vscode-languageclient 的通用通知
// （该打包版本用模板字符串字面量）。

module.exports = {
    id: 'unifiedjs.vscode-mdx',
    displayName: 'MDX',
    testedVersion: '2.0.3',
    notes: 'MDX 无 l10n / package.nls；清单显示字段用 manifestTexts，dist/extension.js 仅替换内嵌 vscode-languageclient 的通用通知文案（MDX 自身无运行期通知）。',
    edits: {
        'dist/extension.js': [
            ['showErrorMessage(t.message,{title:`Retry`,id:`retry`})', 'showErrorMessage(t.message,{title:`重试`,id:`retry`})'],
            ['this.error(`Server initialization failed.`,t)', 'this.error(`服务器初始化失败。`,t)'],
            ['this.error(`Stopping server failed`,e,!1)', 'this.error(`停止服务器失败`,e,!1)', 3],
            ['ErrorCodes.ConnectionInactive,`Client is not running`', 'ErrorCodes.ConnectionInactive,`客户端未运行`', 3],
            ['t??=`A request has failed. See the output for more information.`', 't??=`请求失败。请查看输出以了解更多信息。`'],
            ['(t,`Go to output`)', '(t,`查看输出`)'],
        ],
    },
};
