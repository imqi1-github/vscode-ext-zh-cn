'use strict';

module.exports = {
    id: 'tonybaloney.vscode-pets',
    displayName: 'vscode-pets',
    testedVersion: '1.37.0',
    notes: '官方已自带 package.nls.zh-cn.json，但缺 20 条（新增的猫咪毛色、Monkey 类型、Library 主题），规则包只补这些缺口，并修正一处官方错译（petType.cat “小猫座”→“猫”）。运行期文案走官方 l10n，l10n/bundle.l10n.zh-cn.json 另有 19 个键（与上述毛色/类型同名的小写 ID）没有中文，但扩展的 JS 中没有对应的 l10n.t 调用，注入后不会被使用，因此不处理。',
};
