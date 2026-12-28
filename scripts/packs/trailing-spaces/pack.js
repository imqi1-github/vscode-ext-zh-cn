'use strict';

// Trailing Spaces 运行期文案（dist/extension.js，压缩包）。
// 状态栏消息 "Deleting N trailing space region(s)" / "No trailing spaces to delete!" 与日志前缀。

module.exports = {
    id: 'shardulm94.trailing-spaces',
    displayName: 'Trailing Spaces',
    testedVersion: '0.4.4',
    notes: 'Trailing Spaces 无 l10n / package.nls；清单显示字段用 manifestTexts，状态栏删除提示、输出日志前缀/消息用精确片段替换 dist/extension.js。',
    edits: {
        'dist/extension.js': [
            ['`Deleting ${r} trailing space region${r>1?"s":""}`', '`正在删除 ${r} 处行尾空格`'],
            ['"No trailing spaces to delete!"', '"没有可删除的行尾空格！"'],
            ['this.logger.setPrefix("Trailing Spaces")', 'this.logger.setPrefix("行尾空格")'],
            ['this.logger.log("Configuration loaded")', 'this.logger.log("配置已加载")'],
            ['"Trailing Spaces activated."', '"行尾空格已激活。"'],
            ['"All visible text editors highlighted"', '"已高亮所有可见文本编辑器"'],
            ['`Did not expect undefined config: ${r}`', '`意外的未定义配置：${r}`'],
            ['`File with langauge \'${e.languageId}\' and scheme \'${e.uri.scheme}\' ignored - ${e.fileName}`', '`忽略语言为 \'${e.languageId}\'、方案为 \'${e.uri.scheme}\' 的文件 - ${e.fileName}`'],
            ['`Document changed during save; skipping trailing space deletion to avoid corrupting content - ${e.fileName}`', '`保存期间文档已更改；跳过行尾空格删除以避免损坏内容 - ${e.fileName}`'],
        ],
    },
};
