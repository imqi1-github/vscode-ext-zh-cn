'use strict';
/**
 * 生成 vscode-pets 规则包：官方自带 package.nls.zh-cn.json，但缺 20 条，
 * 规则包只补这些缺口（并修正一处官方错译），译文源 package-nls.zh-cn.json。
 */

const fs = require('fs');
const path = require('path');
const { findInstalled } = require('../lib/locator');

const EXT_ID = 'tonybaloney.vscode-pets';
const TESTED_VERSION = '1.37.0';
const SRC_DIR = path.join(__dirname, 'packs', 'vscode-pets');
const TRANSLATIONS_DIR = path.join(__dirname, '..', 'translations');

function main() {
    const installed = findInstalled(EXT_ID);
    if (!installed) {
        throw new Error(`未安装 ${EXT_ID}`);
    }
    const def = require(path.join(SRC_DIR, 'pack.js'));
    const manifest = JSON.parse(fs.readFileSync(path.join(installed.dir, 'package.json'), 'utf8'));
    if (manifest.version !== TESTED_VERSION) {
        console.warn(`警告：已安装版本 ${manifest.version} 与规则目标 ${TESTED_VERSION} 不同`);
    }

    const nlsZh = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'package-nls.zh-cn.json'), 'utf8'));
    const enNls = JSON.parse(fs.readFileSync(path.join(installed.dir, 'package.nls.json'), 'utf8'));
    for (const key of Object.keys(nlsZh)) {
        if (!Object.prototype.hasOwnProperty.call(enNls, key)) {
            throw new Error(`package-nls.zh-cn.json 的 key 不在 package.nls.json 中：${key}`);
        }
    }

    const pack = {
        id: EXT_ID,
        displayName: def.displayName,
        testedVersion: TESTED_VERSION,
        notes: def.notes,
        packageNlsZhCn: nlsZh,
    };

    const outPath = path.join(TRANSLATIONS_DIR, `${EXT_ID}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    console.log(`生成 ${path.relative(process.cwd(), outPath)}  packageNlsZhCn ${Object.keys(nlsZh).length} 条`);
}

if (require.main === module) {
    main();
}
