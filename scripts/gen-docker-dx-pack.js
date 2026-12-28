'use strict';
/**
 * 生成 Docker DX（docker.docker）规则包：
 *   - manifestTexts：scripts/packs/docker-dx/{en.json,zh.js} 按索引对齐；
 *   - files['dist/extension.js'].edits：pack.js 中的规则，每条 find 的命中次数在生成时实测
 *     （规则显式写了 count 的必须相等，否则必须为 1）。
 */

const fs = require('fs');
const path = require('path');
const { findInstalled } = require('../lib/locator');
const { collectManifestStrings, manifestTextsFromArray } = require('./lib/manifest-index');

const EXT_ID = 'docker.docker';
const SRC_DIR = path.join(__dirname, 'packs', 'docker-dx');
const TRANSLATIONS_DIR = path.join(__dirname, '..', 'translations');

function main() {
    const def = require(path.join(SRC_DIR, 'pack.js'));
    const installed = findInstalled(EXT_ID);
    if (!installed) {
        throw new Error(`未安装 ${EXT_ID}`);
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(installed.dir, 'package.json'), 'utf8'));
    if (manifest.version !== def.testedVersion) {
        console.warn(`警告：已安装版本 ${manifest.version} 与规则目标 ${def.testedVersion} 不同`);
    }

    const en = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'en.json'), 'utf8'));
    const zh = require(path.join(SRC_DIR, 'zh.js'));
    // en.json 必须是当前清单的完整快照，避免扩展更新后清单新增文案而译文缺项
    const current = collectManifestStrings(manifest);
    if (JSON.stringify(current) !== JSON.stringify(en)) {
        throw new Error('en.json 与当前 package.json 的显示字段不一致，请重新导出 en.json 并同步 zh.js');
    }
    const manifestTexts = manifestTextsFromArray(en, zh, 'docker-dx');

    const files = {};
    for (const [relPath, rules] of Object.entries(def.edits)) {
        const full = path.join(installed.dir, relPath);
        if (!fs.existsSync(full)) {
            throw new Error(`扩展中没有 ${relPath}`);
        }
        const source = fs.readFileSync(full, 'utf8');
        const edits = [];
        const problems = [];
        rules.forEach(([find, replace, expected], index) => {
            const count = source.split(find).length - 1;
            const want = expected === undefined ? 1 : expected;
            if (count !== want) {
                problems.push(`第 ${index + 1} 条规则匹配 ${count} 处，预期 ${want} 处：${find.slice(0, 70)}`);
                return;
            }
            edits.push(expected === undefined ? { find, replace } : { find, replace, count });
        });
        if (problems.length > 0) {
            throw new Error(`${relPath}：\n  ${problems.join('\n  ')}`);
        }
        files[relPath] = { edits };
    }

    const pack = {
        id: EXT_ID,
        displayName: def.displayName,
        testedVersion: def.testedVersion,
        notes: def.notes,
        manifestTexts,
        files,
    };
    const outPath = path.join(TRANSLATIONS_DIR, `${EXT_ID}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    console.log(`生成 ${path.relative(process.cwd(), outPath)}  清单 ${Object.keys(manifestTexts).length} 条，运行期 ${files['dist/extension.js'].edits.length} 条`);
}

if (require.main === module) {
    try {
        main();
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
