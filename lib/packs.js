'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_TRANSLATIONS_DIR = path.join(__dirname, '..', 'translations');

function validatePack(pack, file) {
    if (!pack || typeof pack !== 'object') {
        throw new Error(`${file}: 规则包必须是对象`);
    }
    if (typeof pack.id !== 'string' || !/^[^.\s]+\.[^.\s]+$/.test(pack.id)) {
        throw new Error(`${file}: id 必须是 "publisher.name" 形式的扩展 ID`);
    }
    if (pack.files !== undefined && (pack.files === null || typeof pack.files !== 'object' || Array.isArray(pack.files))) {
        throw new Error(`${file}: files 必须是 { "相对路径": { "edits": [...] } } 对象`);
    }
    for (const [relPath, config] of Object.entries(pack.files || {})) {
        if (!relPath || path.isAbsolute(relPath) || relPath.includes('..')) {
            throw new Error(`${file}: files 中的路径必须是扩展目录内的相对路径：${relPath}`);
        }
        if (!config || !Array.isArray(config.edits)) {
            throw new Error(`${file}: ${relPath} 缺少 edits 数组`);
        }
        for (const [index, edit] of config.edits.entries()) {
            if (!edit || typeof edit.find !== 'string' || typeof edit.replace !== 'string') {
                throw new Error(`${file}: ${relPath} 第 ${index + 1} 条规则缺少 find/replace`);
            }
            if (edit.count !== undefined && (!Number.isInteger(edit.count) || edit.count < 1)) {
                throw new Error(`${file}: ${relPath} 第 ${index + 1} 条规则的 count 必须是正整数`);
            }
        }
    }
    if (pack.manifestTexts !== undefined && (pack.manifestTexts === null || typeof pack.manifestTexts !== 'object' || Array.isArray(pack.manifestTexts))) {
        throw new Error(`${file}: manifestTexts 必须是 { "英文": "中文" } 对象`);
    }
    for (const field of ['packageNlsZhCn', 'l10nBundleZhCn', 'packageJsonSet']) {
        if (pack[field] === undefined) {
            continue;
        }
        if (pack[field] === null || typeof pack[field] !== 'object' || Array.isArray(pack[field])) {
            throw new Error(`${file}: ${field} 必须是对象`);
        }
        if (field !== 'packageJsonSet') {
            for (const [key, value] of Object.entries(pack[field])) {
                if (typeof value !== 'string') {
                    throw new Error(`${file}: ${field}["${key}"] 必须是字符串`);
                }
            }
        }
    }
    if (pack.l10nDir !== undefined && (typeof pack.l10nDir !== 'string' || !pack.l10nDir)) {
        throw new Error(`${file}: l10nDir 必须是非空字符串`);
    }
}

function loadPacks(translationsDir = DEFAULT_TRANSLATIONS_DIR) {
    if (!fs.existsSync(translationsDir)) {
        return [];
    }
    const packs = [];
    const files = fs.readdirSync(translationsDir).filter((name) => name.endsWith('.json')).sort();
    for (const file of files) {
        const fullPath = path.join(translationsDir, file);
        let pack;
        try {
            pack = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        } catch (error) {
            throw new Error(`${file}: JSON 解析失败：${error.message}`);
        }
        validatePack(pack, file);
        pack.__file = file;
        if (pack.enabled === false) {
            continue;
        }
        packs.push(pack);
    }
    return packs;
}

function selectPacks(packs, options = {}) {
    const ids = options.ids && options.ids.length > 0 ? options.ids.map((id) => id.toLowerCase()) : null;
    return packs.filter((pack) => !ids || ids.includes(pack.id.toLowerCase()));
}

module.exports = {
    DEFAULT_TRANSLATIONS_DIR,
    loadPacks,
    selectPacks,
    validatePack,
};
