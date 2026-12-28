'use strict';
// markdownlint 运行期文案（bundle.js 与 bundle.web.js 结构相同，常量名一致）。
// 主要是 Code Actions 标题、工作区检查任务标题与日志；日志用于输出通道（用户可见）。

module.exports = {
    id: 'davidanson.vscode-markdownlint',
    displayName: 'markdownlint',
    testedVersion: '0.63.1',
    notes: 'markdownlint 无 l10n / package.nls；清单显示字段用 manifestTexts，运行期 Code Action/任务标题用精确片段替换 bundle.js 与 bundle.web.js（两文件常量名一致）。',
    edits: {
        'bundle.js': [
            ['Ip="More information about "', 'Ip="更多信息："'],
            ['Lp="Fix this violation of "', 'Lp="修复此违规项："'],
            ['Op="Fix all violations of "', 'Op="修复所有违规项："'],
            ['Np=" in the document"', 'Np="（文档中）"'],
            ['Gp=`Fix all supported ${pp} violations${Np}`', 'Gp=`修复所有受支持的 ${pp} 违规项${Np}`'],
            ['Up=`Lint all Markdown files in the workspace with ${pp}`', 'Up=`使用 ${pp} 检查工作区中所有 Markdown 文件`'],
            ['$p=`Details about configuring ${pp} rules`', '$p=`配置 ${pp} 规则的详细信息`'],
            ['Kp="Exception while linting with markdownlint-cli2:\\n"', 'Kp="使用 markdownlint-cli2 检查时发生异常：\\n"'],
        ],
        'bundle.web.js': [
            ['Lh="Fix this violation of "', 'Lh="修复此违规项："'],
            ['Ih="Fix all violations of "', 'Ih="修复所有违规项："'],
            ['Rh=" in the document"', 'Rh="（文档中）"'],
            ['Ph=`Fix all supported ${Ch} violations${Rh}`', 'Ph=`修复所有受支持的 ${Ch} 违规项${Rh}`'],
            ['Uh=`Lint all Markdown files in the workspace with ${Ch}`', 'Uh=`使用 ${Ch} 检查工作区中所有 Markdown 文件`'],
            ['qh=`Details about configuring ${Ch} rules`', 'qh=`配置 ${Ch} 规则的详细信息`'],
            ['zh="Exception while linting with markdownlint-cli2:\\n"', 'zh="使用 markdownlint-cli2 检查时发生异常：\\n"'],
            ['Th="More information about "', 'Th="更多信息："'],
        ],
    },
};
