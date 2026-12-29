'use strict';
// rust-analyzer 清单显示文案中文译文。
//
// en.json 是当前版本清单显示字段的英文快照。
// zh-1 ~ zh-4 是按旧版（0.3.3162）顺序排列的译文数组，这里用旧版英文快照（BASE_EN）
// 把它们还原成 { 英文: 中文 }，因此扩展新增文案不会造成错位；
// 新版本的文案放在 zh-added.js（按英文原文对应）。
//
// en.json 中的每一条都必须有译文，zh-added.js 中的每一条都必须仍出现在 en.json 中。

const fs = require('fs');
const path = require('path');

const en = require('./en.json');
const parts = [
    require('./zh-1'),
    require('./zh-2'),
    require('./zh-3'),
    require('./zh-4'),
];
const added = require('./zh-added');

// 旧版英文快照：与 zh-1 ~ zh-4 的顺序一一对应
const BASE_EN_FILE = path.join(__dirname, 'en-base.json');
const baseEn = JSON.parse(fs.readFileSync(BASE_EN_FILE, 'utf8'));
const baseZh = [].concat(...parts);
if (baseZh.length !== baseEn.length) {
    throw new Error(`rust-analyzer 基础译文数量 ${baseZh.length} 与基础英文快照 ${baseEn.length} 不一致`);
}

const table = {};
baseEn.forEach((key, i) => {
    if (Object.prototype.hasOwnProperty.call(table, key)) {
        throw new Error(`基础英文快照有重复条目：${JSON.stringify(key)}`);
    }
    table[key] = baseZh[i];
});
for (const [key, value] of Object.entries(added)) {
    if (Object.prototype.hasOwnProperty.call(table, key) && table[key] !== value) {
        throw new Error(`zh-added.js 与基础译文的译文不一致：${JSON.stringify(key)}`);
    }
    table[key] = value;
}

const out = {};
for (const key of en) {
    if (!Object.prototype.hasOwnProperty.call(table, key)) {
        throw new Error(`rust-analyzer 清单文案缺少译文，请补充 zh-added.js：${JSON.stringify(key)}`);
    }
    out[key] = table[key];
}
for (const key of Object.keys(added)) {
    if (!en.includes(key)) {
        throw new Error(`zh-added.js 中的文案不在当前清单里（扩展可能已移除）：${JSON.stringify(key)}`);
    }
}
module.exports = out;
