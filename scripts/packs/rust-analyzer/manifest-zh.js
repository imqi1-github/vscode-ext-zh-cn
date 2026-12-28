'use strict';
// rust-analyzer 清单显示文案中文译文。
// 由 4 段按索引对齐的数组与 en.json 合并为 { 英文: 中文 }，生成器会校验键集合完全一致。

const en = require('./en.json');
const parts = [
    require('./zh-1'),
    require('./zh-2'),
    require('./zh-3'),
    require('./zh-4'),
];
const zh = [].concat(...parts);
if (zh.length !== en.length) {
    throw new Error(`rust-analyzer 译文数量与英文不一致：${zh.length} vs ${en.length}`);
}
const out = {};
en.forEach((key, i) => {
    out[key] = zh[i];
});
module.exports = out;
