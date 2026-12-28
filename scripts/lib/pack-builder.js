'use strict';

/**
 * A/B 档规则包构建器：规则配置写在 scripts/packs/<key>/pack.js，
 * 清单译文来自 scripts/packs/<key>/{en.json,zh.js}（按顺序对齐的数组）。
 *
 * pack.js 导出：
 *   id, displayName, testedVersion, notes,
 *   edits: { '相对路径': [ [find, replace, count?], ... ] }
 */

const fs = require('fs');
const path = require('path');
const { loadManifestTexts } = require('./manifest-index');

const PACKS_DIR = path.join(__dirname, '..', 'packs');
const TRANSLATIONS_DIR = path.join(__dirname, '..', '..', 'translations');

function buildPack(key) {
    const packDir = path.join(PACKS_DIR, key);
    const def = require(path.join(packDir, 'pack.js'));
    const manifestTexts = loadManifestTexts(packDir, key);
    const files = {};
    for (const [relPath, rules] of Object.entries(def.edits || {})) {
        files[relPath] = {
            edits: rules.map(([find, replace, count]) => ({
                find,
                replace,
                ...(count === undefined ? {} : { count }),
            })),
        };
    }
    const pack = {
        id: def.id,
        displayName: def.displayName,
        testedVersion: def.testedVersion,
        notes: def.notes,
        manifestTexts,
        ...(Object.keys(files).length > 0 ? { files } : {}),
    };
    const outPath = path.join(TRANSLATIONS_DIR, `${def.id}.json`);
    fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
    const editCount = Object.values(files).reduce((sum, f) => sum + f.edits.length, 0);
    return { outPath, manifestCount: Object.keys(manifestTexts).length, editCount, fileCount: Object.keys(files).length };
}

module.exports = { buildPack, PACKS_DIR, TRANSLATIONS_DIR };
