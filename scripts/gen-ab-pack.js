'use strict';

/**
 * 规则包生成器（A/B 档）：
 *   node scripts/gen-ab-pack.js <key> [<key> ...]
 *
 * 每个规则定义在 scripts/packs/<key>/pack.js（id/displayName/testedVersion/notes/edits），
 * 清单译文在 scripts/packs/<key>/{en.json,zh.js}（按索引对齐的数组），
 * 由 scripts/lib/pack-builder.js 合并生成 translations/<id>.json。
 */

const { buildPack } = require('./lib/pack-builder');

const KEYS = [
    'fim-autocomplete',
    'yaml',
    'markdownlint',
    'rainbow-csv',
    'intelephense',
    'liveserver',
    'phpfmt',
    'mdx',
    'jupyter-keymap',
    'jupyter-renderers',
    'jupyter-cell-tags',
    'jupyter-slideshow',
    'ai-commit-message',
    'path-intellisense',
    'npm-intellisense',
    'css-peek',
    'auto-rename-tag',
    'auto-close-tag',
    'highlight-matching-tag',
    'color-highlight',
    'gutter-preview',
    'filesize',
    'todo-highlight',
    'multi-formatter',
    'trailing-spaces',
    'editorconfig',
    'github-actions',
];

function main() {
    const requested = process.argv.slice(2);
    const keys = requested.length > 0 ? requested : KEYS;
    let failed = false;
    let totalManifest = 0;
    let totalEdits = 0;
    for (const key of keys) {
        if (!KEYS.includes(key)) {
            console.error(`未知规则包 key：${key}`);
            failed = true;
            continue;
        }
        try {
            const result = buildPack(key);
            totalManifest += result.manifestCount;
            totalEdits += result.editCount;
            console.log(
                `[${key}] -> ${result.outPath} | 清单 ${result.manifestCount} 条 | 运行期 ${result.editCount} 条（${result.fileCount} 个文件）`,
            );
        } catch (error) {
            console.error(`[${key}] 失败: ${error.message}`);
            failed = true;
        }
    }
    console.log(`\n完成：${keys.length} 个规则包，清单文本共 ${totalManifest} 条，运行期编辑规则共 ${totalEdits} 条。`);
    process.exit(failed ? 1 : 0);
}

main();
