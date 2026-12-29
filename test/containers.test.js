'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus } = require('../lib/engine');
const { restorePristine } = require('./helpers');
const { findInstalled } = require('../lib/locator');

const CONTAINERS_ID = 'ms-azuretools.vscode-containers';
const installed = findInstalled(CONTAINERS_ID);
const skip = installed ? false : '未安装 Container Tools 扩展，跳过集成测试';

test('Container Tools 2.5.3 汉化规则包（官方 l10n/nls 资源注入）', { skip }, () => {
    const pack = loadPacks().find((item) => item.id === CONTAINERS_ID);
    assert.ok(pack, '应存在 Container Tools 规则包');
    assert.equal(Object.keys(pack.packageNlsZhCn).length, 369);
    assert.equal(Object.keys(pack.l10nBundleZhCn).length, 544);

    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'containers-extzh-'));
    const extDir = path.join(tempRoot, 'containers');
    fs.cpSync(installed.dir, extDir, { recursive: true });
    restorePristine(extDir, pack);
    try {
        const originalPkg = fs.readFileSync(path.join(extDir, 'package.json'));
        const originalNls = JSON.parse(fs.readFileSync(path.join(extDir, 'package.nls.json'), 'utf8'));
        assert.equal(JSON.parse(originalPkg.toString()).l10n, undefined);

        // 规则包里的每个清单 key 必须来自 package.nls.json，每个 l10n key 必须来自 bundle 里的 l10n.t 调用
        for (const key of Object.keys(pack.packageNlsZhCn)) {
            assert.ok(Object.prototype.hasOwnProperty.call(originalNls, key), `未知的 nls key：${key}`);
        }
        const bundle = fs.readFileSync(path.join(extDir, 'dist', 'extension.bundle.js'), 'utf8');
        for (const key of Object.keys(pack.l10nBundleZhCn)) {
            const present = bundle.includes(key)
                || bundle.includes(JSON.stringify(key))
                || bundle.includes(`'${key.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`);
            assert.ok(present, `bundle 中找不到原文：${key}`);
        }

        const dry = applyPack(extDir, pack, { dryRun: true });
        assert.equal(dry.ok, true, JSON.stringify(dry.errors));
        assert.deepEqual(dry.files.map((file) => [file.file, file.status]), [
            ['package.json', 'would-change'],
            ['package.nls.zh-cn.json', 'would-create'],
            ['l10n/bundle.l10n.zh-cn.json', 'would-create'],
        ]);

        const applied = applyPack(extDir, pack);
        assert.equal(applied.ok, true, JSON.stringify(applied.errors));
        const pkg = JSON.parse(fs.readFileSync(path.join(extDir, 'package.json'), 'utf8'));
        assert.equal(pkg.l10n, './l10n');
        assert.equal(pkg.contributes.commands[0].title, '%vscode-containers.commands.compose.down%');
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'package.json.bak')), originalPkg);
        const nlsZh = JSON.parse(fs.readFileSync(path.join(extDir, 'package.nls.zh-cn.json'), 'utf8'));
        assert.equal(Object.keys(nlsZh).length, 369);
        assert.equal(nlsZh['vscode-containers.views.containers'], '容器');
        assert.equal(nlsZh['vscode-containers.commands.images.build'], '构建映像...');
        const l10nZh = JSON.parse(fs.readFileSync(path.join(extDir, 'l10n', 'bundle.l10n.zh-cn.json'), 'utf8'));
        assert.equal(Object.keys(l10nZh).length, 544);
        assert.equal(l10nZh['Pruning containers...'], '正在清理容器...');
        assert.equal(l10nZh['Are you sure you want to remove all stopped containers?'], '确定要移除所有已停止的容器吗？');
        assert.equal(fs.existsSync(path.join(extDir, 'l10n', 'bundle.l10n.json')), false);
        assert.equal(getPackStatus(extDir, pack).applied, true);

        const again = applyPack(extDir, pack);
        assert.equal(again.ok, true);
        assert.ok(again.files.every((file) => file.status === 'unchanged'), JSON.stringify(again.files));

        const restored = restorePack(extDir, pack);
        assert.equal(restored.ok, true);
        assert.deepEqual(restored.files.map((file) => [file.file, file.status]), [
            ['package.json', 'restored'],
            ['package.nls.zh-cn.json', 'deleted'],
            ['l10n/bundle.l10n.zh-cn.json', 'deleted'],
        ]);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'package.json')), originalPkg);
        assert.equal(fs.existsSync(path.join(extDir, 'l10n')), false);
        assert.equal(getPackStatus(extDir, pack).applied, false);
    } finally {
        fs.rmSync(tempRoot, { recursive: true, force: true });
    }
});

test('Container Tools 规则包生成的 l10n.zh-cn.json 与 package.nls 文件格式有效', { skip: false }, () => {
    const root = path.join(__dirname, '..');
    const pack = JSON.parse(fs.readFileSync(path.join(root, 'translations', `${CONTAINERS_ID}.json`), 'utf8'));
    assert.equal(pack.id, CONTAINERS_ID);
    assert.equal(pack.testedVersion, '2.5.3');

    // 输出 JSON 需严格可解析（无 BOM、无尾随逗号），且键值是字符串
    for (const [name, obj] of [['packageNlsZhCn', pack.packageNlsZhCn], ['l10nBundleZhCn', pack.l10nBundleZhCn]]) {
        assert.equal(typeof obj, 'object');
        for (const [k, v] of Object.entries(obj)) {
            assert.equal(typeof k, 'string');
            assert.equal(typeof v, 'string');
            assert.ok(k.length > 0 && v.length > 0, `${name} 存在空键或空值`);
        }
    }
    // 清单占位符中文版不应改变 key 名（带参数占位符的命令标题保持 %key% 引用）
    const enNls = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'packs', 'vscode-containers', 'package-nls.zh-cn.json'), 'utf8'));
    assert.equal(Object.keys(enNls).length, Object.keys(pack.packageNlsZhCn).length);
    assert.ok(Object.values(pack.packageNlsZhCn).some((v) => /[\u4e00-\u9fff]/.test(v)));
    assert.ok(Object.values(pack.l10nBundleZhCn).some((v) => /[\u4e00-\u9fff]/.test(v)));
    // 品牌/占位符保留抽查
    assert.equal(pack.l10nBundleZhCn['Docker Hub'], 'Docker Hub');
    assert.ok(pack.l10nBundleZhCn['Removed {0} stopped container(s) and reclaimed {1} MB of space.'].includes('{0}'));
    assert.ok(pack.l10nBundleZhCn['Removed {0} stopped container(s) and reclaimed {1} MB of space.'].includes('{1}'));
});
