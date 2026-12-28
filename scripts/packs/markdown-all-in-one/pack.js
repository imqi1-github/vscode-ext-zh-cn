'use strict';

module.exports = {
    id: 'yzhang.markdown-all-in-one',
    displayName: 'Markdown All in One',
    testedVersion: '3.6.3',
    notes: '官方已自带 package.nls.zh-cn.json，但缺 6 条（粗体/斜体/删除线/任务列表切换命令，以及两个新设置项），规则包只补这些缺口。扩展没有 l10n，运行期另外有 6 条提示（如 omittedFromToc 配置错误、路径超出当前文件夹）是硬编码英文，用精确片段替换补上。',
};
