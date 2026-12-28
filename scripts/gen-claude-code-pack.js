'use strict';
/**
 * 生成 Claude Code for VS Code 规则包（anthropic.claude-code）。
 *
 * 只处理扩展宿主侧 extension.js 的运行期文案。规则定义在 scripts/packs/claude-code/pack.js，
 * 每条 find 的命中次数在生成时实测：规则里显式写了 count 的，实测值必须与之相等；
 * 没写的，实测值必须为 1。任何一条不符即失败，不写出规则包。
 */

const fs = require('fs');
const path = require('path');
const { findInstalled } = require('../lib/locator');

const EXT_ID = 'anthropic.claude-code';
const SRC_DIR = path.join(__dirname, 'packs', 'claude-code');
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
            if (typeof find !== 'string' || typeof replace !== 'string') {
                problems.push(`第 ${index + 1} 条规则不是 [find, replace] 形式`);
                return;
            }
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
        id: def.id,
        displayName: def.displayName,
        testedVersion: def.testedVersion,
        notes: def.notes,
        files,
    };
    const outPath = path.join(TRANSLATIONS_DIR, `${def.id}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    const total = Object.values(files).reduce((sum, item) => sum + item.edits.length, 0);
    console.log(`生成 ${path.relative(process.cwd(), outPath)}  ${Object.keys(files).length} 个文件，${total} 条规则`);
}

if (require.main === module) {
    try {
        main();
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
