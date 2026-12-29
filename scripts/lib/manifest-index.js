'use strict';

/**
 * 清单显示字段工具：与 lib/engine.js 的 DISPLAY_FIELDS 一致，
 * 按出现顺序收集 package.json 中需要翻译的唯一字符串。
 *
 * 译文源约定（scripts/packs/<key>/）：
 *   - en.json：按顺序排列的英文原文数组（生成器/测试用来校验快照）
 *   - zh.js  ：module.exports = [按同样顺序排列的中文译文]（数组）
 * 生成器用 loadManifestTexts(dir, label) 合并为 { 英文: 中文 } 并校验数量一致。
 */

const fs = require('fs');
const path = require('path');
const { DISPLAY_FIELDS, IDENTIFIER_SECTIONS } = require('../../lib/engine');

function collectManifestStrings(pkg) {
    const out = [];
    const seen = new Set();
    const push = (value) => {
        if (typeof value !== 'string' || value === '' || seen.has(value)) {
            return;
        }
        seen.add(value);
        out.push(value);
    };
    if (typeof pkg.description === 'string') {
        push(pkg.description);
    }
    function walk(node, section = '') {
        if (Array.isArray(node)) {
            for (const item of node) {
                walk(item, section);
            }
            return;
        }
        if (!node || typeof node !== 'object') {
            return;
        }
        for (const [key, value] of Object.entries(node)) {
            if (key === 'enumDescriptions' && Array.isArray(value)) {
                for (const item of value) {
                    push(item);
                }
                continue;
            }
            if (typeof value === 'string') {
                // problemMatchers / problemPatterns 的 name 是 tasks.json 引用的标识符，不采集
                const isIdentifier = key === 'name' && IDENTIFIER_SECTIONS.has(section);
                if (DISPLAY_FIELDS.has(key) && !isIdentifier) {
                    push(value);
                }
                continue;
            }
            walk(value, key);
        }
    }
    walk(pkg.contributes || {}, 'contributes');
    return out;
}

function manifestTextsFromArray(en, zh, label) {
    if (!Array.isArray(en)) {
        throw new Error(`${label}: en.json 必须是数组`);
    }
    if (!Array.isArray(zh)) {
        throw new Error(`${label}: zh.js 必须是译文数组`);
    }
    if (zh.length !== en.length) {
        throw new Error(`${label}: 译文数量 ${zh.length} 与英文条目数 ${en.length} 不一致`);
    }
    const texts = {};
    en.forEach((key, index) => {
        if (typeof key !== 'string' || key === '') {
            throw new Error(`${label}: en[${index}] 不是有效字符串`);
        }
        const value = zh[index];
        if (typeof value !== 'string' || value.trim() === '') {
            throw new Error(`${label}: 第 ${index} 条译文为空（原文：${JSON.stringify(key.slice(0, 60))}）`);
        }
        texts[key] = value;
    });
    return texts;
}

function loadManifestTexts(packDir, label) {
    const enPath = path.join(packDir, 'en.json');
    const zhPath = path.join(packDir, 'zh.js');
    const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
    delete require.cache[require.resolve(zhPath)];
    const zh = require(zhPath);
    return manifestTextsFromArray(en, zh, label);
}

module.exports = {
    collectManifestStrings,
    manifestTextsFromArray,
    loadManifestTexts,
};
