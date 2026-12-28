'use strict';

// Multi Formatter 运行期文案（out/formatter.js 少量日志/错误）。

module.exports = {
    id: 'jota0222.multi-formatter',
    displayName: 'Multi Formatter',
    testedVersion: '1.6.2',
    notes: 'Multi Formatter 无 l10n / package.nls；清单显示字段用 manifestTexts，out/formatter.js 的输出日志/错误消息用精确片段替换。',
    edits: {
        'out/formatter.js': [
            ['`Registering actions and formatter for supported languages`', '`正在为受支持的语言注册操作和格式化程序`'],
            ['"We cannot format again while formatting"', '"正在格式化时无法再次格式化"'],
            ['"There is no document to get the language from"', '"没有可获取语言的文档"'],
            ['"There is no config we can update"', '"没有可更新的配置"'],
            ['`There is no document to get the language from`', '`没有可获取语言的文档`'],
            ['`There is no config we can update`', '`没有可更新的配置`'],
            ['`Added the default formatter ${this.defaultFormatter} to the list`', '`已将默认格式化程序 ${this.defaultFormatter} 添加到列表`'],
            ['"Saving after formatting on save"', '"在保存时格式化后再次保存"'],
        ],
    },
};
