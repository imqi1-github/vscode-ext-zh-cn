'use strict';

// YAML 扩展（redhat.vscode-yaml 2.0.0）规则包定义。
// 清单：32 条显示文本（en.json / zh.js）。
// 运行期：客户端 dist/extension.js 的遥测、通知、状态、语言客户端通用文案；
// 已自带 dist/l10n/bundle.l10n.zh-cn.json（yaml-language-server 的 60 条校验/补全文案），不重复注入。

module.exports = {
    id: 'redhat.vscode-yaml',
    displayName: 'YAML',
    testedVersion: '2.0.0',
    notes: 'YAML 扩展无 package.nls，但自带 l10n bundle（zh-cn 已含 60 条 yaml-language-server 校验/补全文案）；规则包用 manifestTexts 翻译 32 条清单显示字段，用精确片段替换翻译 dist/extension.js 的遥测/通知、警告与语言客户端通用文案（l10n bundle 原样保留）。',
    edits: {
        'dist/extension.js': [
            // 遥测加入提示（按钮文本与比较同步）
            [
                'showInformationMessage(r,"Accept","Deny"),!s)return;clearTimeout(i),this.settings.updateTelemetryEnabledConfig("Accept"===s)',
                'showInformationMessage(r,"接受","拒绝"),!s)return;clearTimeout(i),this.settings.updateTelemetryEnabledConfig("接受"===s)',
            ],
            // 大纲符号上限提示
            [
                '`${t}\\nUse setting \'${h.maxItemsComputed}\' to configure the limit.`,n,i,o)',
                '`${t}\\n使用设置 \'${h.maxItemsComputed}\' 配置此上限。`,n,i,o)',
            ],
            [
                'const n="Ok",i="Open Settings",o="Don\'t Show Again"',
                'const n="确定",i="打开设置",o="不再显示"',
            ],
            // 不兼容扩展提示
            [
                'n=`The ${t.join(", ")} extensions are incompatible with VSCode-YAML. Please uninstall them.`',
                'n=`${t.join("、")} 这些扩展与 VSCode-YAML 不兼容，请卸载它们。`',
            ],
            // 读取文件失败
            [
                '`Error while retrieving content of \'${e}\': ${t}`',
                '`读取 \'${e}\' 的内容时出错：${t}`',
            ],
            // 自定义架构加载失败
            [
                '`Cannot Load content for: ${t}. Unknown schema: \'${n.scheme}\'`',
                '`无法加载内容：${t}。未知架构：\'${n.scheme}\'`',
            ],
            [
                '`Cannot Load content for: \'${e.toString()}\' `',
                '`无法加载内容：\'${e.toString()}\' `',
            ],
            // 扩展推荐
            [
                'e.install="Install",e.never="Never",e.later="Later"',
                'e.install="安装",e.never="从不",e.later="稍后"',
            ],
            [
                '`Installing ${t||e}...`',
                '`正在安装 ${t||e}...`',
            ],
            [
                '`Successfully installed ${t||e}.`',
                '`已成功安装 ${t||e}。`',
            ],
            // 语言服务器崩溃
            [
                '`The ${this.name} server crashed ${this.maxRestartCount+1} times in the last 3 minutes. The server will not be restarted.`',
                '`${this.name} 服务器在过去 3 分钟内崩溃了 ${this.maxRestartCount+1} 次。服务器将不再重启。`',
            ],
            // 语言客户端通用通知
            ['"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"'],
            ['"Go to output"', '"查看输出"'],
            ['"Server initialization failed."', '"服务器初始化失败。"'],
            ['"Stopping server failed"', '"停止服务器失败"', 2],
            ['"Retry"', '"重试"'],
            ['"Client is not running"', '"客户端未运行"', 3],
        ],
    },
};
