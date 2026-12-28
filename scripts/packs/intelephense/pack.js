'use strict';

// PHP Intelephense 运行期文案。
// 许可证按钮 "Open" 与比较使用同一变量 i，改 i 的赋值即可同步。
// 语言客户端通用通知（Server initialization failed. 等）与扩展自身消息共处一处，按出现次数精确替换。

module.exports = {
    id: 'bmewburn.vscode-intelephense-client',
    displayName: 'PHP Intelephense',
    testedVersion: '1.18.5',
    notes: 'PHP Intelephense 无 l10n / package.nls；清单显示字段用 manifestTexts 翻译，运行期许可证输入/更新提示/语言客户端通用通知用精确片段替换 lib/extension.js。',
    edits: {
        'lib/extension.js': [
            // 许可证密钥输入与激活
            ['"Intelephense Licence Key"', '"Intelephense 许可证密钥"'],
            ['"A licence key must be a 15 character alphanumeric string."', '"许可证密钥必须是 15 位字母数字字符串。"'],
            ['"Your Intelephense licence key has been activated."', '"你的 Intelephense 许可证密钥已激活。"'],
            ['"Key could not be activated at this time. Please contact support."', '"当前无法激活密钥，请联系技术支持。"'],
            // 版本更新提示（按钮 Open / Dismiss）
            [
                '`Intelephense updated to ${y}.\\nSupport the development of this extension and access other great features by purchasing a licence at https://intelephense.com.`',
                '`Intelephense 已更新到 ${y}。\\n请支持本扩展的开发：购买许可证即可获得更多强大功能，详情见 https://intelephense.com。`',
            ],
            ['const n=e.globalState.get(S),i="Open";', 'const n=e.globalState.get(S),i="打开";'],
            [',"Dismiss")', ',"忽略")'],
            // 语言客户端通用通知
            ['showErrorMessage(t.message,{title:"Retry",id:"retry"})', 'showErrorMessage(t.message,{title:"重试",id:"retry"})'],
            ['i.window.showErrorMessage(t.message),this.error("Server initialization failed.",t)', 'i.window.showErrorMessage(t.message),this.error("服务器初始化失败。",t)'],
            ['this.error("Stopping server failed",e,!1)', 'this.error("停止服务器失败",e,!1)', 2],
            ['"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"'],
            ['"Go to output"', '"查看输出"'],
            ['"Client is not running"', '"客户端未运行"', 3],
        ],
    },
};
