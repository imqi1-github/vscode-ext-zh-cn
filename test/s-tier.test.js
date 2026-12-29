'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus, filesForPack, backupPathFor, markerPathFor } = require('../lib/engine');
const { findInstalled } = require('../lib/locator');

function existsMsg(id) {
    const installed = findInstalled(id);
    return { installed, skip: installed ? false : `未安装 ${id}，跳过` };
}

function copyAndApply(t, id, expectFiles) {
    const { installed, skip } = existsMsg(id);
    if (skip) return null;
    const pack = loadPacks().find((item) => item.id === id);
    assert.ok(pack, `应存在 ${id} 规则包`);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 's-tier-'));
    const extDir = path.join(tempRoot, id.replace(/[^a-z0-9]/gi, '_'));
    fs.cpSync(installed.dir, extDir, { recursive: true });
    t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));

    // 已安装的扩展可能已被本工具汉化（同目录下留有 .bak / .extzh-created）。
    // 测试必须以原版为起点：只还原本规则包涉及的文件，不碰其他工具留下的备份。
    for (const rel of filesForPack(pack, extDir)) {
        const target = path.join(extDir, ...rel.split('/'));
        const backup = backupPathFor(target);
        const marker = markerPathFor(target);
        if (fs.existsSync(backup)) {
            fs.copyFileSync(backup, target);
        }
        if (fs.existsSync(marker)) {
            fs.rmSync(marker);
        }
    }

    const before = {};
    for (const f of expectFiles) before[f] = fs.readFileSync(path.join(extDir, f));

    const dry = applyPack(extDir, pack, { dryRun: true });
    assert.equal(dry.ok, true, JSON.stringify(dry.errors));
    assert.equal(dry.versionMismatch, false);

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
    assert.ok(again.files.every((x) => x.status === 'unchanged' || x.status === 'no-change'), JSON.stringify(again.files));
    return { pack, extDir, before, expectFiles };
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

test('Error Lens 3.30.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'usernamehw.errorlens', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    const pkg = JSON.parse(fs.readFileSync(path.join(ctx.extDir, 'package.json'), 'utf8'));
    assert.equal(pkg.description, '改进错误、警告和其他语言诊断的高亮显示。');
    assert.equal(pkg.contributes.commands[0].command, 'errorLens.toggle');
    assert.equal(pkg.contributes.commands[0].title, '切换（启用/禁用）全部');
    assert.equal(pkg.contributes.commands[0].category, 'Error Lens');
    assert.equal(pkg.contributes.configuration.properties['errorLens.enabled'].markdownDescription, '控制所有装饰和功能（命令除外）。');
    assert.deepEqual(
        pkg.contributes.configuration.properties['errorLens.messageBackgroundMode'].enumDescriptions,
        ['整行会被高亮显示。', '内联消息会被高亮显示。', '消息不会被高亮显示（仅有前景色）。'],
    );
    const js = fs.readFileSync(path.join(ctx.extDir, 'dist/extension.js'), 'utf8');
    assert.ok(js.includes('没有活动的文本编辑器。'));
    assert.ok(js.includes('"Error Lens：错误图标"'));
    assert.ok(js.includes('"$(clippy) 复制代码"'));
    // 剩余英文：与 Error Lens 自身无关的语言客户端通用字符串（0 个时也通过）
    restoreAndVerify(ctx);
});

test('ESLint 3.0.34 规则包', async (t) => {
    const ctx = copyAndApply(t, 'dbaeumer.vscode-eslint', ['package.json', 'client/out/extension.js', 'server/out/eslintServer.js']);
    if (!ctx) return;
    const pkg = JSON.parse(fs.readFileSync(path.join(ctx.extDir, 'package.json'), 'utf8'));
    assert.equal(pkg.description, '将 ESLint JavaScript 集成到 VS Code 中。');
    assert.equal(pkg.contributes.commands[0].command, 'eslint.executeAutofix');
    assert.equal(pkg.contributes.commands[0].title, '修复所有可自动修复的问题');
    assert.equal(pkg.contributes.configuration.properties['eslint.enable'].description, '控制是否启用 eslint。');
    const client = fs.readFileSync(path.join(ctx.extDir, 'client/out/extension.js'), 'utf8');
    assert.ok(client.includes('"关闭："') === false);
    assert.ok(client.includes('"查看输出"'));
    assert.ok(client.includes('打开输出通道'));
    assert.ok(client.includes('"ESLint 服务器已重启。"'));
    const server = fs.readFileSync(path.join(ctx.extDir, 'server/out/eslintServer.js'), 'utf8');
    assert.ok(server.includes('"未找到 ESLint 配置。"'));
    restoreAndVerify(ctx);
});

test('Ruff 2026.102.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'charliermarsh.ruff', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    const pkg = JSON.parse(fs.readFileSync(path.join(ctx.extDir, 'package.json'), 'utf8'));
    assert.equal(pkg.description, '为 Python 提供 Ruff 代码检查器和格式化程序支持的 Visual Studio Code 扩展。');
    assert.equal(pkg.contributes.commands[0].title, '修复所有可自动修复的问题');
    assert.equal(pkg.contributes.commands[0].command, 'ruff.executeAutofix');
    assert.equal(pkg.contributes.configuration.properties['ruff.enable'].markdownDescription, '是否启用 Ruff 扩展。');
    const js = fs.readFileSync(path.join(ctx.extDir, 'dist/extension.js'), 'utf8');
    assert.ok(js.includes('"查看日志"'));
    assert.ok(js.includes('"Python 环境"===e'));
    assert.ok(js.includes('l10n.t("Server failed to start.")'));
    assert.ok(js.includes('l10n.t("Open logs")'));
    const bundle = JSON.parse(fs.readFileSync(path.join(ctx.extDir, 'l10n/bundle.l10n.zh-cn.json'), 'utf8'));
    assert.equal(bundle['Server failed to start.'], '服务器启动失败。');
    assert.equal(bundle['Open logs'], '打开日志');
    assert.equal(pkg.l10n, './l10n');
    restoreAndVerify(ctx);
});

test('Prisma 31.13.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'prisma.prisma', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    const pkg = JSON.parse(fs.readFileSync(path.join(ctx.extDir, 'package.json'), 'utf8'));
    assert.match(pkg.description, /为 \.prisma 文件添加/);
    assert.equal(pkg.contributes.commands[0].command, 'prisma.restartLanguageServer');
    assert.equal(pkg.contributes.commands[0].title, '重启语言服务器');
    assert.equal(pkg.contributes.views.prismaActivitybar[0].name, 'Prisma Postgres（云端）');
    assert.equal(pkg.contributes.views.prismaActivitybar[1].name, 'Prisma Postgres（本地）');
    const js = fs.readFileSync(path.join(ctx.extDir, 'dist/extension.js'), 'utf8');
    assert.ok(js.includes('"Prisma 语言服务器已重启。"'));
    assert.ok(js.includes('{title:"删除"}'));
    assert.ok(js.includes('==="删除"'));
    restoreAndVerify(ctx);
});

test('rust-analyzer 0.3.3170 规则包', async (t) => {
    const ctx = copyAndApply(t, 'rust-lang.rust-analyzer', ['package.json', 'out/main.js']);
    if (!ctx) return;
    const pkg = JSON.parse(fs.readFileSync(path.join(ctx.extDir, 'package.json'), 'utf8'));
    assert.equal(pkg.description, 'Visual Studio Code 的 Rust 语言支持');
    assert.equal(pkg.contributes.commands[0].command, 'rust-analyzer.viewHir');
    assert.equal(pkg.contributes.commands[0].title, '查看 HIR');
    assert.equal(pkg.contributes.commands[1].title, '查看 MIR');
    const props = {};
    for (const c of (Array.isArray(pkg.contributes.configuration) ? pkg.contributes.configuration : [pkg.contributes.configuration])) {
        Object.assign(props, c.properties || {});
    }
    assert.equal(props['rust-analyzer.checkOnSave'] && props['rust-analyzer.checkOnSave'].markdownDescription, '保存时运行检查命令以获取诊断。');
    assert.equal(pkg.contributes.walkthroughs[0].title, '了解 rust-analyzer');
    // 0.3.3170 新增的资源管理器视图
    assert.ok(pkg.contributes.views.explorer.some((view) => view.name === 'Rust 依赖'));
    // problemMatchers / problemPatterns 的 name 是 tasks.json 以 "$<name>" 引用的标识符，必须保持原样
    for (const matcher of pkg.contributes.problemMatchers) {
        assert.ok(['rustc', 'rustc-json', 'rust-panic', 'rustc-watch'].includes(matcher.name), `problemMatcher.name 被改动了：${matcher.name}`);
    }
    for (const pattern of pkg.contributes.problemPatterns) {
        assert.ok(['rustc', 'rustc-json', 'rust-panic'].includes(pattern.name), `problemPattern.name 被改动了：${pattern.name}`);
    }
    const js = fs.readFileSync(path.join(ctx.extDir, 'out/main.js'), 'utf8');
    assert.ok(js.includes('"查看输出"'));
    assert.ok(js.includes('"不再显示此提示"'));
    restoreAndVerify(ctx);
});
