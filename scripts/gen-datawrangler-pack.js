'use strict';
/**
 * 生成 ms-toolsai.datawrangler 规则包。
 *
 * 三部分：
 *   1. packageNlsZhCn：补官方 package.nls.zh-cn.json 缺失的 27 条（译文源 package-nls.zh-cn.json）；
 *   2. l10nBundleZhCn：补官方 l10n/bundle.l10n.zh-cn.json 未翻译的条目（译文源 l10n.zh-cn.json）；
 *   3. files.<bundle>.edits：Data Wrangler 界面（表格、筛选/排序面板、操作列表）的文案不在 l10n 中，
 *      而是各 Webview bundle 内的字符串表（`键:"英文"`）。译文源 webview-en.json（从 bundle 导出的英文表）
 *      + webview-zh-N.json（分片译文），对每个 bundle 逐键实测命中次数并写入 count，
 *      保证规则与该文件的实际内容一致。
 */

const fs = require('fs');
const path = require('path');
const { findInstalled } = require('../lib/locator');

const EXT_ID = 'ms-toolsai.datawrangler';
const TESTED_VERSION = '1.24.3';
const SRC_DIR = path.join(__dirname, 'packs', 'datawrangler');
const TRANSLATIONS_DIR = path.join(__dirname, '..', 'translations');

// 含完整界面字符串表的 Webview bundle；extension.js / extension.web.bundle.js 只含操作字符串表，
// 命中数不同，因此按文件实测 count，不假设各文件一致。
const BUNDLES = [
    'out/dataWranglerGrid.bundle.js',
    'out/dataViewerFilters.bundle.js',
    'out/dataViewerSorts.bundle.js',
    'out/dataWranglerOperation.bundle.js',
    'out/dataWranglerCleaningSteps.bundle.js',
    'out/dataWranglerSummary.bundle.js',
    'out/notebookOutputRenderer.bundle.js',
    'out/dataWranglerCodePreview.bundle.js',
    'out/extension.js',
    'out/extension.web.bundle.js',
];

function readJson(file, label) {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        throw new Error(`${label}: ${error.message}`);
    }
}

function loadWebviewTranslations() {
    const zh = {};
    for (const file of fs.readdirSync(SRC_DIR).filter((name) => /^webview-zh-\d+\.json$/.test(name)).sort()) {
        const part = readJson(path.join(SRC_DIR, file), file);
        for (const [id, value] of Object.entries(part)) {
            if (Object.prototype.hasOwnProperty.call(zh, id)) {
                throw new Error(`webview 译文重复：${id}`);
            }
            if (typeof value !== 'string' || !/[\u4e00-\u9fff]/.test(value) || /["\\\r\n]/.test(value)) {
                throw new Error(`${file}: ${id} 的译文无效（需含中文，且不含双引号、反斜杠、换行）`);
            }
            zh[id] = value;
        }
    }
    return zh;
}

function findTableEntries(source, id, raw) {
    // 表项形如 `{键:"值"}` 或 `,键:"值"`。把前导分隔符一并计入查找片段，
    // 这样引擎的纯子串计数不会把 HeaderContextMenuGridOperationX 误算成 OperationX。
    const hits = [];
    for (const lead of ['{', ',']) {
        const needle = lead + id + ':"' + raw + '"';
        let index = -1;
        while ((index = source.indexOf(needle, index + 1)) !== -1) {
            hits.push(needle);
        }
    }
    return hits;
}

function buildWebviewEdits(extDir) {
    const en = readJson(path.join(SRC_DIR, 'webview-en.json'), 'webview-en.json');
    const zh = loadWebviewTranslations();
    const unknown = Object.keys(zh).filter((id) => !Object.prototype.hasOwnProperty.call(en, id));
    if (unknown.length > 0) {
        throw new Error(`webview 译文中有未知键：${unknown.slice(0, 5).join(', ')}`);
    }
    const placeholder = (text) => (String(text).match(/\{\d+\}/g) || []).sort().join(',');
    for (const [id, value] of Object.entries(zh)) {
        const raw = en[id].raw;
        if (placeholder(raw) !== placeholder(value)) {
            throw new Error(`webview 译文占位符不一致：${id}`);
        }
        if (/["\\\r\n]/.test(raw)) {
            throw new Error(`英文表 ${id} 含需要转义的字符，需单独处理`);
        }
    }

    const files = {};
    const stats = [];
    for (const relPath of BUNDLES) {
        const full = path.join(extDir, relPath);
        if (!fs.existsSync(full)) {
            throw new Error(`扩展中没有 ${relPath}，版本可能已变化`);
        }
        const source = fs.readFileSync(full, 'utf8');
        const edits = [];
        let matched = 0;
        for (const id of Object.keys(en)) {
            const translation = zh[id];
            if (!translation) {
                continue;
            }
            const raw = en[id].raw;
            const needles = findTableEntries(source, id, raw);
            if (needles.length === 0) {
                continue; // 该 bundle 不含此 UI 字符串表项
            }
            matched += needles.length;
            // 同一片段在同一文件里可能出现多次（一个文案用于多个 UI 位置），合并为一条规则并写实际命中数
            const counts = new Map();
            for (const find of needles) {
                counts.set(find, (counts.get(find) || 0) + 1);
            }
            for (const [find, count] of counts) {
                edits.push({
                    find,
                    replace: find.slice(0, 1) + id + ':"' + translation + '"',
                    count,
                });
            }
        }
        if (edits.length === 0) {
            throw new Error(`${relPath} 没有匹配到任何字符串表项，版本可能已变化`);
        }
        files[relPath] = { edits };
        stats.push({ relPath, rules: edits.length, hits: matched });
    }
    return { files, stats, translated: Object.keys(zh).length, tableSize: Object.keys(en).length };
}

function main() {
    const installed = findInstalled(EXT_ID);
    if (!installed) {
        throw new Error(`未安装 ${EXT_ID}`);
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(installed.dir, 'package.json'), 'utf8'));
    if (manifest.version !== TESTED_VERSION) {
        console.warn(`警告：已安装版本 ${manifest.version} 与规则目标 ${TESTED_VERSION} 不同`);
    }

    const pack = {
        id: EXT_ID,
        displayName: manifest.displayName || 'Data Wrangler',
        testedVersion: TESTED_VERSION,
        notes: '微软官方扩展。清单与扩展宿主文案走官方 package.nls / l10n，规则包只补官方中文的缺口（package.nls 缺 27 条、l10n 未译 10 条）；Data Wrangler 界面（表格、筛选/排序面板、操作列表）的文案不在 l10n 中，而是各 Webview bundle 内的字符串表，用精确片段替换。True/False 等数据值保持原样。',
        packageNlsZhCn: readJson(path.join(SRC_DIR, 'package-nls.zh-cn.json'), 'package-nls.zh-cn.json'),
        l10nBundleZhCn: readJson(path.join(SRC_DIR, 'l10n.zh-cn.json'), 'l10n.zh-cn.json'),
    };

    const enNls = JSON.parse(fs.readFileSync(path.join(installed.dir, 'package.nls.json'), 'utf8'));
    for (const key of Object.keys(pack.packageNlsZhCn)) {
        if (!Object.prototype.hasOwnProperty.call(enNls, key)) {
            throw new Error(`package-nls.zh-cn.json 的 key 不在 package.nls.json 中：${key}`);
        }
    }
    const defaultBundle = path.join(installed.dir, 'l10n', 'bundle.l10n.qps-ploc.json');
    const allL10n = readJson(defaultBundle, 'bundle.l10n.qps-ploc.json');
    for (const key of Object.keys(pack.l10nBundleZhCn)) {
        if (!Object.prototype.hasOwnProperty.call(allL10n, key)) {
            throw new Error(`l10n.zh-cn.json 的 key 不在英文 bundle 中：${JSON.stringify(key).slice(0, 80)}`);
        }
    }

    const webview = buildWebviewEdits(installed.dir);
    pack.files = webview.files;

    const outPath = path.join(TRANSLATIONS_DIR, `${EXT_ID}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    console.log(`生成 ${path.relative(process.cwd(), outPath)}`);
    console.log(`  packageNlsZhCn ${Object.keys(pack.packageNlsZhCn).length} 条，l10nBundleZhCn ${Object.keys(pack.l10nBundleZhCn).length} 条`);
    console.log(`  Webview 字符串表 ${webview.translated}/${webview.tableSize} 条已译`);
    for (const item of webview.stats) {
        console.log(`  ${item.relPath}: ${item.rules} 条规则，共 ${item.hits} 处`);
    }
}

if (require.main === module) {
    main();
}

module.exports = { findTableEntries, BUNDLES };
