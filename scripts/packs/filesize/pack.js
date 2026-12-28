'use strict';

// filesize 运行期文案（dist/extension.js，webpack 单文件，字符串为双引号/模板）。
// 详情输出面板的 header 与状态栏 tooltip、README 错误提示。

module.exports = {
    id: 'mkxml.vscode-filesize',
    displayName: 'filesize',
    testedVersion: '3.3.0',
    notes: 'filesize 无 l10n / package.nls；清单显示字段用 manifestTexts，状态栏 tooltip、详情输出面板标题与模板用精确片段替换 dist/extension.js。',
    edits: {
        'dist/extension.js': [
            ['"Current file size - Click to toggle more info"', '"当前文件大小 - 点击切换更多信息"', 2],
            ['`Raw: ${o.prettySize}`', '`原始：${o.prettySize}`'],
            ['` | Gz: ${o.gzipSize}`', '` | Gz：${o.gzipSize}`'],
            ['` | Br: ${o.brotliSize}`', '` | Br：${o.brotliSize}`'],
            ['header:"Size"', 'header:"大小"'],
            ['header:"Raw size"', 'header:"原始大小"'],
            ['"Gzipped"', '"Gzip 后"'],
            ['"Brotli"', '"Brotli 后"'],
            ['"Mime type"', '"MIME 类型"'],
            ['"Created"', '"创建时间"'],
            ['"Changed"', '"修改时间"'],
            ['"No file information available for this context!"', '"此上下文没有可用的文件信息！"'],
        ],
    },
};
