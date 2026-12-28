'use strict';
// 生成 ms-azuretools.vscode-containers 规则包（官方 l10n/nls 资源注入方式）
// 先校验脚本目录内的译文键与已安装扩展的英文键完全一致，再写入 translations/ 规则包。

const fs = require('fs');
const path = require('path');
const { findInstalled } = require('../lib/locator');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(__dirname, 'packs', 'vscode-containers');
const EXT_ID = 'ms-azuretools.vscode-containers';
const TESTED_VERSION = '2.5.3';

function decodeJsString(raw) {
    // raw 包含两侧引号；只支持普通转义序列，不执行任何代码
    const quote = raw[0];
    const body = raw.slice(1, -1);
    let out = '';
    for (let i = 0; i < body.length; i++) {
        const c = body[i];
        if (c !== '\\') {
            out += c;
            continue;
        }
        const n = body[++i];
        switch (n) {
            case 'n': out += '\n'; break;
            case 'r': out += '\r'; break;
            case 't': out += '\t'; break;
            case 'b': out += '\b'; break;
            case 'f': out += '\f'; break;
            case 'v': out += '\v'; break;
            case '0': out += '\0'; break;
            case 'x': out += String.fromCharCode(parseInt(body.slice(i + 1, i + 3), 16)); i += 2; break;
            case 'u':
                if (body[i + 1] === '{') {
                    const end = body.indexOf('}', i + 2);
                    out += String.fromCodePoint(parseInt(body.slice(i + 2, end), 16));
                    i = end;
                } else {
                    out += String.fromCharCode(parseInt(body.slice(i + 1, i + 5), 16));
                    i += 4;
                }
                break;
            case '\r':
                if (body[i + 1] === '\n') i++;
                break;
            case '\n':
                break;
            default: out += n === undefined ? '' : n; break;
        }
    }
    if (quote !== raw[raw.length - 1]) {
        throw new Error('字符串字面量未正确闭合');
    }
    return out;
}

function extractL10nMessages(bundlePath) {
    const src = fs.readFileSync(bundlePath, 'utf8');
    let idx = 0;
    const messages = [];
    while ((idx = src.indexOf('.l10n.t(', idx)) !== -1) {
        let i = idx + '.l10n.t('.length;
        while (/\s/.test(src[i])) i++;
        const q = src[i];
        if (q === "'" || q === '"' || q === '`') {
            let j = i + 1;
            let ok = true;
            while (j < src.length) {
                const c = src[j];
                if (c === '\\') { j += 2; continue; }
                if (c === q) break;
                if (q === '`' && c === '$' && src[j + 1] === '{') { ok = false; break; }
                j++;
            }
            if (ok && src[j] === q) {
                messages.push(decodeJsString(src.slice(i, j + 1)));
            }
        }
        idx = i;
    }
    return Array.from(new Set(messages));
}

function checkKeys(label, enKeys, zhObj) {
    const zhKeys = Object.keys(zhObj);
    const missing = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(zhObj, k));
    const extra = zhKeys.filter((k) => !enKeys.includes(k));
    const empty = zhKeys.filter((k) => typeof zhObj[k] !== 'string' || zhObj[k].trim() === '');
    console.log(`[${label}] 英文键 ${enKeys.length}，译文 ${zhKeys.length}，缺失 ${missing.length}，多余 ${extra.length}，空译文 ${empty.length}`);
    if (missing.length > 0) console.log('  缺失示例:', missing.slice(0, 10));
    if (extra.length > 0) console.log('  多余示例:', extra.slice(0, 10));
    if (empty.length > 0) console.log('  空译文:', empty.slice(0, 10));
    if (missing.length || extra.length || empty.length) {
        process.exitCode = 1;
        throw new Error(`${label} 译文与英文键不一致`);
    }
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
    const nls = JSON.parse(fs.readFileSync(path.join(installed.dir, 'package.nls.json'), 'utf8'));
    const nlsZhCn = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'package-nls.zh-cn.json'), 'utf8'));
    checkKeys('package.nls', Object.keys(nls), nlsZhCn);

    const bundlePath = path.join(installed.dir, 'dist', 'extension.bundle.js');
    const l10nEn = extractL10nMessages(bundlePath);
    const l10nZh = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'l10n.zh-cn.json'), 'utf8'));
    checkKeys('bundle.l10n', l10nEn, l10nZh);

    // 检查占位符 {0} {1} ... 是否在译文中保留
    const placeholderIssues = [];
    for (const key of l10nEn) {
        const enPh = (key.match(/\{\d+\}/g) || []).sort().join(',');
        const zhPh = (String(l10nZh[key]).match(/\{\d+\}/g) || []).sort().join(',');
        if (enPh !== zhPh) {
            placeholderIssues.push({ key, enPh, zhPh });
        }
    }
    if (placeholderIssues.length > 0) {
        console.log('占位符不一致:', placeholderIssues);
        throw new Error('占位符不一致');
    }

    const packPath = path.join(ROOT, 'translations', `${EXT_ID}.json`);
    const pack = {
        id: EXT_ID,
        displayName: manifest.displayName || 'Container Tools',
        testedVersion: TESTED_VERSION,
        notes: '微软官方扩展，界面文案通过 package.nls.json 与 vscode.l10n.t 走官方本地化机制；规则包注入 package.nls.zh-cn.json、l10n/bundle.l10n.zh-cn.json、l10n/bundle.l10n.json 并补 "l10n": "./l10n"。',
        packageNlsZhCn: nlsZhCn,
        l10nBundleZhCn: l10nZh,
    };
    fs.writeFileSync(packPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    console.log(`生成规则包: ${packPath}`);
    console.log(`  packageNlsZhCn: ${Object.keys(nlsZhCn).length} 条，l10nBundleZhCn: ${Object.keys(l10nZh).length} 条`);
}

main();
