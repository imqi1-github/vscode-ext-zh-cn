'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus, filesForPack, backupPathFor, markerPathFor } = require('../lib/engine');
const { findInstalled } = require('../lib/locator');
const { collectManifestStrings } = require('../scripts/lib/manifest-index');

/**
 * 在临时副本上试算 → 应用 → node --check → 幂等重打。
 * expectFiles: 规则包会触及的所有相对路径（含 package.json 与新建的 nls/l10n 文件则不在检查之列，
 *              这里只列已存在且需要还原校验的文件）。
 */
function copyAndApply(t, id, expectFiles, options = {}) {
    const installed = findInstalled(id);
    if (!installed) {
        t.skip?.(`未安装 ${id}`);
        return null;
    }
    const pack = loadPacks().find((item) => item.id === id);
    assert.ok(pack, `应存在 ${id} 规则包`);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-tier-'));
    const extDir = path.join(tempRoot, id.replace(/[^a-z0-9]/gi, '_'));
    fs.cpSync(installed.dir, extDir, { recursive: true });
    t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));
    restorePristine(extDir, pack);

    const before = {};
    for (const f of expectFiles) before[f] = fs.readFileSync(path.join(extDir, f));

    // 清单显示字段必须全部有译文（collectManifestStrings 的每一条都在 manifestTexts 中）
    const pkg = JSON.parse(before['package.json'].toString('utf8'));
    const missing = collectManifestStrings(pkg).filter(
        (text) => !pack.manifestTexts || !Object.prototype.hasOwnProperty.call(pack.manifestTexts, text),
    );
    assert.deepEqual(missing, [], `${id} 清单显示字段缺少译文`);

    const dry = applyPack(extDir, pack, { dryRun: true });
    assert.equal(dry.ok, true, JSON.stringify(dry.errors));
    assert.equal(dry.versionMismatch, false, `${id} 版本与 testedVersion 不一致`);

    const applied = applyPack(extDir, pack);
    assert.equal(applied.ok, true, JSON.stringify(applied.errors));
    for (const f of expectFiles) {
        if (f.endsWith('.js')) {
            const check = spawnSync(process.execPath, ['--check', path.join(extDir, f)], { encoding: 'utf8' });
            assert.equal(check.status, 0, `${f}: ${check.stderr}`);
        }
    }
    const again = applyPack(extDir, pack);
    assert.equal(again.ok, true);
    assert.ok(
        again.files.every((x) => x.status === 'unchanged' || x.status === 'no-change'),
        JSON.stringify(again.files),
    );
    return { pack, extDir, before, expectFiles, options };
}

/**
 * 把“已安装扩展的副本”还原为英文原版，供测试作为起点。
 *
 * 已安装的扩展可能已被本工具汉化（同目录下留有 .bak / .extzh-created），
 * 直接复制得到的是译文，“原版应为英文”与“还原后逐字节一致”的断言都会失败。
 * 只还原本规则包涉及的文件：其他汉化工具也会在同目录留下 .bak，那些不属于本工具，不能动。
 */
function restorePristine(extDir, pack) {
    for (const rel of filesForPack(pack, extDir)) {
        const target = path.join(extDir, ...rel.split('/'));
        const backup = backupPathFor(target);
        const marker = markerPathFor(target);
        if (fs.existsSync(marker)) {
            // 引擎新建的文件：原版本不存在，连同标记一起删除
            fs.rmSync(target, { force: true });
            fs.rmSync(marker, { force: true });
            continue;
        }
        if (fs.existsSync(backup)) {
            fs.copyFileSync(backup, target);
        }
        // 原版的安装目录里不应有任何备份或标记，否则“试算不产生备份”之类的断言会失败
        fs.rmSync(backup, { force: true });
        fs.rmSync(marker, { force: true });
    }
}

function restoreAndVerify(ctx) {
    if (!ctx) return;
    const restored = restorePack(ctx.extDir, ctx.pack);
    assert.equal(restored.ok, true);
    for (const f of ctx.expectFiles) {
        assert.deepEqual(fs.readFileSync(path.join(ctx.extDir, f)), ctx.before[f], `${f} 应逐字节恢复`);
    }
    assert.equal(getPackStatus(ctx.extDir, ctx.pack).applied, false);
}

module.exports = { copyAndApply, restoreAndVerify, restorePristine };
