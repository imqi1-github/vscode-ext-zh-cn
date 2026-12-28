'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { applyPack, restorePack, getPackStatus, translateManifest } = require('../lib/engine');

function makeTempDir(prefix) {
    return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function makeFixture() {
    const dir = makeTempDir('extzh-fixture-');
    const pkg = {
        name: 'demo-ext',
        publisher: 'demo',
        version: '1.2.3',
        description: 'Demo extension.',
        contributes: {
            commands: [
                { command: 'demo.hello', title: 'Demo: Say Hello' },
            ],
            views: {
                demo: [{ id: 'demo.view', name: 'Demo Tasks' }],
            },
            configuration: {
                title: 'Demo',
                properties: {
                    'demo.mode': {
                        type: 'string',
                        description: 'Choose a mode.',
                        enum: ['a', 'b'],
                        enumDescriptions: ['First mode', 'Second mode'],
                    },
                },
            },
        },
    };
    fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, '\t') + '\n');
    const js = [
        "const a = 'Hello';",
        "const b = 'Hello';",
        "const c = 'KeepMe';",
        '',
    ].join('\n');
    fs.writeFileSync(path.join(dir, 'out', 'extension.js'), js);
    const pack = {
        id: 'demo.demo-ext',
        testedVersion: '1.2.3',
        manifestTexts: {
            'Demo extension.': '演示扩展。',
            'Demo: Say Hello': 'Demo: 打招呼',
            'Demo Tasks': '演示任务',
            'Choose a mode.': '选择模式。',
            'First mode': '第一种模式',
            'Second mode': '第二种模式',
        },
        files: {
            'out/extension.js': {
                edits: [
                    { find: "'Hello'", replace: "'你好'", count: 2 },
                ],
            },
        },
    };
    return { dir, pack };
}

test('translateManifest 只翻译显示字段，不碰协议字段', () => {
    const pkg = {
        description: 'Demo extension.',
        contributes: {
            commands: [{ command: 'demo.hello', title: 'Demo: Say Hello' }],
            configuration: { properties: { 'demo.mode': { enum: ['a'], description: 'Choose a mode.', enumDescriptions: ['First mode'] } } },
        },
    };
    const texts = {
        'Demo extension.': '演示扩展。',
        'Demo: Say Hello': 'Demo: 打招呼',
        'Choose a mode.': '选择模式。',
        'First mode': '第一种模式',
    };
    const input = JSON.stringify(pkg, null, 2) + '\n';
    const { content, applied } = translateManifest(input, texts);
    const out = JSON.parse(content);
    assert.equal(out.description, '演示扩展。');
    assert.equal(out.contributes.commands[0].command, 'demo.hello');
    assert.equal(out.contributes.commands[0].title, 'Demo: 打招呼');
    assert.deepEqual(out.contributes.configuration.properties['demo.mode'].enum, ['a']);
    assert.equal(out.contributes.configuration.properties['demo.mode'].description, '选择模式。');
    assert.deepEqual(out.contributes.configuration.properties['demo.mode'].enumDescriptions, ['第一种模式']);
    assert.equal(applied.length, 4);
});

test('applyPack / restorePack / 幂等重打', () => {
    const { dir, pack } = makeFixture();
    const originalPkg = fs.readFileSync(path.join(dir, 'package.json'));
    const originalJs = fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8');

    // dryRun 不写盘、不建备份
    const dry = applyPack(dir, pack, { dryRun: true });
    assert.equal(dry.ok, true);
    assert.deepEqual(dry.files.map((f) => f.status), ['would-change', 'would-change']);
    assert.equal(fs.existsSync(path.join(dir, 'package.json.bak')), false);

    const applied = applyPack(dir, pack);
    assert.equal(applied.ok, true);
    assert.deepEqual(applied.files.map((f) => f.status), ['applied', 'applied']);
    assert.equal(fs.readFileSync(path.join(dir, 'package.json.bak'), 'utf8'), originalPkg.toString());
    assert.equal(fs.readFileSync(path.join(dir, 'out', 'extension.js.bak'), 'utf8'), originalJs);
    const patched = fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8');
    assert.equal(patched, "const a = '你好';\nconst b = '你好';\nconst c = 'KeepMe';\n");
    const patchedPkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    assert.equal(patchedPkg.contributes.commands[0].title, 'Demo: 打招呼');

    // 再次应用：以 .bak 为底，结果不变，不叠加替换
    const again = applyPack(dir, pack);
    assert.equal(again.ok, true);
    assert.deepEqual(again.files.map((f) => f.status), ['unchanged', 'unchanged']);
    assert.equal(fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8'), patched);

    // 规则翻译文案变更后重打，仍以原始备份为底，原备份不被覆盖
    const pack2 = {
        ...pack,
        files: { 'out/extension.js': { edits: [{ find: "'Hello'", replace: "'您好'", count: 2 }] } },
    };
    const reapplied = applyPack(dir, pack2);
    assert.equal(reapplied.ok, true);
    assert.equal(reapplied.files.find((f) => f.file === 'out/extension.js').status, 'applied');
    assert.equal(fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8'), "const a = '您好';\nconst b = '您好';\nconst c = 'KeepMe';\n");
    assert.equal(fs.readFileSync(path.join(dir, 'out', 'extension.js.bak'), 'utf8'), originalJs);

    // 状态：以原版备份为底校验规则（pack 仍可匹配原版）
    const status = getPackStatus(dir, pack);
    assert.equal(status.applied, true);
    assert.equal(status.partial, false);
    assert.equal(status.compatible, true);

    // 还原：按字节恢复，删除 .bak
    const restored = restorePack(dir, pack);
    assert.equal(restored.ok, true);
    assert.deepEqual(restored.files.map((f) => f.status), ['restored', 'restored']);
    assert.equal(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'), originalPkg.toString());
    assert.equal(fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8'), originalJs);
    assert.equal(fs.existsSync(path.join(dir, 'package.json.bak')), false);
    assert.equal(fs.existsSync(path.join(dir, 'out', 'extension.js.bak')), false);
    assert.equal(getPackStatus(dir, pack).applied, false);
});

test('任一规则匹配数不符时整包中止，不写任何文件也不建备份', () => {
    const { dir, pack } = makeFixture();
    const originalPkg = fs.readFileSync(path.join(dir, 'package.json'), 'utf8');
    const originalJs = fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8');
    const broken = {
        ...pack,
        files: {
            'out/extension.js': {
                edits: [
                    { find: "'Hello'", replace: "'你好'", count: 2 },
                    { find: "'NotExists'", replace: "'不存在'", count: 1 },
                ],
            },
        },
    };
    const result = applyPack(dir, broken);
    assert.equal(result.ok, false);
    assert.equal(result.errors.length, 1);
    assert.match(result.errors[0].message, /匹配 0 处，预期 1 处/);
    assert.equal(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'), originalPkg);
    assert.equal(fs.readFileSync(path.join(dir, 'out', 'extension.js'), 'utf8'), originalJs);
    assert.equal(fs.existsSync(path.join(dir, 'package.json.bak')), false);
    assert.equal(fs.existsSync(path.join(dir, 'out', 'extension.js.bak')), false);
    assert.equal(getPackStatus(dir, pack).compatible, true);
    assert.equal(getPackStatus(dir, broken).compatible, false);
});

test('官方本地化资源注入：package.nls.zh-cn.json + l10n bundle + l10n 字段', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-nls-'));
    const pkg = {
        name: 'demo-nls',
        publisher: 'demo',
        version: '1.0.0',
        contributes: {
            commands: [{ command: 'demo.cmd', title: '%demo.cmd.title%' }],
        },
    };
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, '\t') + '\n');
    fs.writeFileSync(path.join(dir, 'package.nls.json'), JSON.stringify({ 'demo.cmd.title': 'Demo Command' }, null, 4) + '\n');
    fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'out', 'extension.js'), "require('vscode').l10n.t('Hello');\n");
    const originalPkg = fs.readFileSync(path.join(dir, 'package.json'));
    const pack = {
        id: 'demo.demo-nls',
        testedVersion: '1.0.0',
        packageNlsZhCn: { 'demo.cmd.title': '演示命令' },
        l10nBundleZhCn: { Hello: '你好' },
    };

    const dry = applyPack(dir, pack, { dryRun: true });
    assert.equal(dry.ok, true, JSON.stringify(dry.errors));
    assert.deepEqual(dry.files.map((file) => [file.file, file.status]), [
        ['package.json', 'would-change'],
        ['package.nls.zh-cn.json', 'would-create'],
        ['l10n/bundle.l10n.zh-cn.json', 'would-create'],
    ]);
    assert.equal(fs.existsSync(path.join(dir, 'package.nls.zh-cn.json')), false);
    assert.equal(fs.existsSync(path.join(dir, 'l10n')), false);

    const applied = applyPack(dir, pack);
    assert.equal(applied.ok, true, JSON.stringify(applied.errors));
    assert.deepEqual(applied.files.map((file) => [file.file, file.status]), [
        ['package.json', 'applied'],
        ['package.nls.zh-cn.json', 'created'],
        ['l10n/bundle.l10n.zh-cn.json', 'created'],
    ]);
    const patchedPkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    assert.equal(patchedPkg.l10n, './l10n');
    assert.deepEqual(patchedPkg.contributes.commands[0], { command: 'demo.cmd', title: '%demo.cmd.title%' });
    assert.equal(fs.readFileSync(path.join(dir, 'package.json.bak'), 'utf8'), originalPkg.toString());
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'package.nls.zh-cn.json'), 'utf8')), { 'demo.cmd.title': '演示命令' });
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'l10n', 'bundle.l10n.zh-cn.json'), 'utf8')), { Hello: '你好' });
    assert.equal(fs.existsSync(path.join(dir, 'l10n', 'bundle.l10n.json')), false);
    assert.equal(fs.existsSync(path.join(dir, 'package.nls.zh-cn.json.extzh-created')), true);
    assert.equal(fs.existsSync(path.join(dir, 'l10n', 'bundle.l10n.zh-cn.json.extzh-created')), true);
    assert.equal(fs.existsSync(path.join(dir, 'package.nls.zh-cn.json.bak')), false);

    const status = getPackStatus(dir, pack);
    assert.equal(status.applied, true);
    assert.equal(status.partial, false);
    assert.equal(status.compatible, true);

    const again = applyPack(dir, pack);
    assert.equal(again.ok, true);
    assert.ok(again.files.every((file) => file.status === 'unchanged'), JSON.stringify(again.files));

    const restored = restorePack(dir, pack);
    assert.equal(restored.ok, true);
    assert.deepEqual(restored.files.map((file) => [file.file, file.status]), [
        ['package.json', 'restored'],
        ['package.nls.zh-cn.json', 'deleted'],
        ['l10n/bundle.l10n.zh-cn.json', 'deleted'],
    ]);
    assert.equal(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'), originalPkg.toString());
    assert.equal(fs.existsSync(path.join(dir, 'package.nls.zh-cn.json')), false);
    assert.equal(fs.existsSync(path.join(dir, 'package.nls.zh-cn.json.extzh-created')), false);
    assert.equal(fs.existsSync(path.join(dir, 'l10n')), false);
    assert.equal(getPackStatus(dir, pack).applied, false);
    fs.rmSync(dir, { recursive: true, force: true });
});

test('packageNls 译文 key 不在 package.nls.json 时校验失败且不写入', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-nls-bad-'));
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'x', publisher: 'y', version: '1.0.0' }));
    fs.writeFileSync(path.join(dir, 'package.nls.json'), JSON.stringify({ known: 'Known' }));
    const before = fs.readFileSync(path.join(dir, 'package.json'), 'utf8');
    const pack = { id: 'y.x', testedVersion: '1.0.0', packageNlsZhCn: { unknown: '未知' } };
    const result = applyPack(dir, pack);
    assert.equal(result.ok, false);
    assert.match(result.errors[0].message, /译文 key 不在 package\.nls\.json 中：unknown/);
    assert.equal(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'), before);
    assert.equal(fs.existsSync(path.join(dir, 'package.nls.zh-cn.json')), false);
    fs.rmSync(dir, { recursive: true, force: true });
});
