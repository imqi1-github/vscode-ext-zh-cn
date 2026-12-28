'use strict';
// Docker DX（docker.docker）运行期文案：只翻译用户可见的通知、按钮和两个输出通道名称。
//
// 不翻译（有意为之）：
//   - "Connection to server got closed..." 等 5 条：既写入日志，又用于 === 比较来识别错误类型，翻译会使识别失效；
//   - "Client is not running" 等 vscode-languageclient 内部错误、console/日志文本；
//   - "Sign-in enforcement is enabled"：用于匹配 Docker 命令的 stderr 输出；
//   - 按钮 {title:"Retry",id:"retry"} 的 id 与 "retry"===t.id 比较（内部标识）。
// 按钮 "Don't show again" / "Open Docker Desktop" / "Install Docker Desktop" 同时用于显示和 === 比较，
// 因此按整段字面量替换，显示处与比较处一并替换（命中数由生成器实测）。

module.exports = {
    id: 'docker.docker',
    displayName: 'Docker DX',
    testedVersion: '0.19.2',
    notes: '无 package.nls / l10n。清单 25 条显示字段用 manifestTexts；运行期只翻译 Docker 未运行时的 3 条通知及 3 个按钮（按钮文字参与比较，同步替换）和输出通道名称。语言服务器的日志与错误类型标识、vscode-languageclient 内部错误不翻译。',
    edits: {
        // label 不在引擎的显示字段白名单里（它在很多扩展中是协议字段），
        // 调试器类型名与配置片段名用片段规则翻译，在清单显示字段翻译之后应用。
        'package.json': [
            ['"label": "Docker: Build"', '"label": "Docker: 构建"', 2],
        ],
        'dist/extension.js': [
            ['"Docker is not running. To get help with your Dockerfile, sign in to Docker Desktop."', '"Docker 未运行。如需 Dockerfile 相关帮助，请登录 Docker Desktop。"'],
            ['"Docker is not running. To get help with your Dockerfile, start Docker."', '"Docker 未运行。如需 Dockerfile 相关帮助，请启动 Docker。"'],
            ['"Docker is not running. To get help with your Dockerfile, install Docker."', '"Docker 未运行。如需 Dockerfile 相关帮助，请安装 Docker。"'],
            // 按钮：显示处 + 比较处
            ['"Don\'t show again"', '"不再提示"', 6],
            ['"Open Docker Desktop"', '"打开 Docker Desktop"', 2],
            ['"Install Docker Desktop"', '"安装 Docker Desktop"', 2],
            // 打开 Docker Desktop 失败的模态错误（两种平台分支）
            ['`Failed to open Docker Desktop: open ${e}`', '`打开 Docker Desktop 失败：open ${e}`'],
            ['`Failed to open Docker Desktop: ${e}`', '`打开 Docker Desktop 失败：${e}`'],
            // 语言服务器请求失败时的默认提示
            ['"A request has failed. See the output for more information."', '"请求失败。详情请查看输出。"'],
            // 输出通道名称
            ['createOutputChannel("Docker Language Server")', 'createOutputChannel("Docker 语言服务器")'],
        ],
    },
};
