'use strict';
/**
 * 生成 Markdown All in One 规则包：
 *   1. packageNlsZhCn：补官方 package.nls.zh-cn.json 缺失的 6 条；
 *   2. files['dist/node/main.js'].edits：扩展没有 l10n，6 条运行期提示为硬编码英文。
 */

const fs = require('fs');
const path = require('path');
const { findInstalled } = require('../lib/locator');

const EXT_ID = 'yzhang.markdown-all-in-one';
const TESTED_VERSION = '3.6.3';
const SRC_DIR = path.join(__dirname, 'packs', 'markdown-all-in-one');
const TRANSLATIONS_DIR = path.join(__dirname, '..', 'translations');
const MAIN = 'dist/node/main.js';

// [find, replace] —— find 为 main.js 中出现的原始字面量（含两侧引号）。
// 统一用单引号书写，这样字面量内部的双引号和反引号都不需要转义。
const RUNTIME_EDITS = [
    // 弃用设置提示（模板字符串）
    ['`The setting \'markdown.extension.${t}\' has been deprecated.`', '`设置“markdown.extension.${t}”已弃用。`'],
    // 批量打印时选择的输出文件夹超出当前文件夹
    ['"Cannot use a path outside the current folder"', '"不能使用当前文件夹之外的路径"'],
    // omittedFromToc 配置校验（第一条在源码中由单引号包裹）
    ['\'`omittedFromToc` must be an object (e.g. `{"README.md": ["# Introduction"]}`)\'', '\'`omittedFromToc` 必须是对象（例如 `{"README.md": ["# Introduction"]}`）\''],
    ['"Each property value of `omittedFromToc` setting must be a string array."', '"`omittedFromToc` 设置的每个属性值都必须是字符串数组。"'],
    ['`Invalid entry "${e}" in \\`omittedFromToc\\``', '`omittedFromToc 中存在无效条目“${e}”`'],
    // 批量打印：导入 Zola slug
    ['"Importing Zola Slug... Please try again."', '"正在导入 Zola Slug… 请重试。"'],
    // 批量打印：输入输出文件夹
    ['prompt:"Please specify an output folder"', 'prompt:"请指定输出文件夹"'],
];

function main() {
    const installed = findInstalled(EXT_ID);
    if (!installed) {
        throw new Error(`未安装 ${EXT_ID}`);
    }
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

    const source = fs.readFileSync(path.join(installed.dir, MAIN), 'utf8');
    const edits = [];
    for (const [find, replace] of RUNTIME_EDITS) {
        const count = source.split(find).length - 1;
        if (count !== 1) {
            throw new Error(`${MAIN} 中规则匹配 ${count} 次（预期 1 次）：${find.slice(0, 60)}`);
        }
        edits.push({ find, replace });
    }

    const pack = {
        id: EXT_ID,
        displayName: 'Markdown All in One',
        testedVersion: TESTED_VERSION,
        notes: '官方已自带 package.nls.zh-cn.json，但缺 6 条（粗体/斜体/删除线/任务列表命令和两个新设置项），规则包只补这些缺口；扩展没有 l10n，另有 7 条运行期提示为硬编码英文，用精确片段替换。',
        packageNlsZhCn: nlsZh,
        files: { [MAIN]: { edits } },
    };

    const outPath = path.join(TRANSLATIONS_DIR, `${EXT_ID}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    console.log(`生成 ${path.relative(process.cwd(), outPath)}`);
    console.log(`  packageNlsZhCn ${Object.keys(nlsZh).length} 条，运行期编辑 ${edits.length} 条`);
}

if (require.main === module) {
    main();
}

module.exports = { RUNTIME_EDITS };
