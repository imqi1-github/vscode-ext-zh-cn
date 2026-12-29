'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus } = require('../lib/engine');
const { restorePristine } = require('./helpers');
const { findInstalled } = require('../lib/locator');

const TAILWIND_ID = 'bradlc.vscode-tailwindcss';
const installed = findInstalled(TAILWIND_ID);
const skip = installed ? false : '未安装 Tailwind CSS IntelliSense 扩展，跳过集成测试';

test('Tailwind CSS IntelliSense 0.16.0 汉化规则包', { skip }, () => {
    const pack = loadPacks().find((item) => item.id === TAILWIND_ID);
    assert.ok(pack, '应存在 Tailwind CSS 规则包');
    assert.ok(Object.keys(pack.manifestTexts).length >= 29);

    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tailwindcss-extzh-'));
    const extDir = path.join(tempRoot, 'tailwindcss');
    fs.cpSync(installed.dir, extDir, { recursive: true });
    restorePristine(extDir, pack);
    try {
        const originalPkg = fs.readFileSync(path.join(extDir, 'package.json'));
        const originalExt = fs.readFileSync(path.join(extDir, 'dist', 'extension.js'));
        const originalServer = fs.readFileSync(path.join(extDir, 'dist', 'tailwindServer.js'));

        const dry = applyPack(extDir, pack, { dryRun: true });
        assert.equal(dry.ok, true, JSON.stringify(dry.errors));
        assert.deepEqual(dry.files.map((file) => [file.file, file.status]), [
            ['package.json', 'would-change'],
            ['dist/extension.js', 'would-change'],
            ['dist/tailwindServer.js', 'would-change'],
        ]);

        const applied = applyPack(extDir, pack);
        assert.equal(applied.ok, true, JSON.stringify(applied.errors));

        // 语法检查
        for (const file of ['dist/extension.js', 'dist/tailwindServer.js']) {
            const check = spawnSync(process.execPath, ['--check', path.join(extDir, file)], { encoding: 'utf8' });
            assert.equal(check.status, 0, `${file}: ${check.stderr}`);
        }

        // 清单只改显示字段，协议字段不动
        const pkg = JSON.parse(fs.readFileSync(path.join(extDir, 'package.json'), 'utf8'));
        assert.equal(pkg.name, 'vscode-tailwindcss');
        assert.equal(pkg.contributes.commands[0].command, 'tailwindCSS.showOutput');
        assert.equal(pkg.contributes.commands[0].enablement, 'tailwindCSS.hasOutputChannel');
        assert.equal(pkg.contributes.commands[0].title, 'Tailwind CSS: 显示输出');
        assert.equal(pkg.contributes.commands[1].title, 'Tailwind CSS: 排序所选类名');
        assert.equal(pkg.contributes.configuration.properties['tailwindcss-intellisense.trace.server'].enum.join(','), 'off,messages,verbose');
        assert.equal(pkg.contributes.configuration.properties['tailwindCSS.lint.cssConflict'].markdownDescription, '同一 HTML 元素上应用相同 CSS 属性的类名');
        assert.equal(pkg.contributes.configuration.properties['tailwindCSS.emmetCompletions'].markdownDescription, '启用 Emmet 风格语法下的类名补全，例如 `div.bg-red-500.uppercase`');

        // 运行期：extension.js
        const extPatched = fs.readFileSync(path.join(extDir, 'dist', 'extension.js'), 'utf8');
        assert.ok(extPatched.includes('正在定位服务器'));
        assert.ok(extPatched.includes('正在启动服务器...'));
        assert.ok(extPatched.includes('正在为 Tailwind CSS 语言模式启动 CSS 服务器'));
        assert.ok(extPatched.includes('服务器未启动。搜索 Tailwind CSS 相关文件耗时过长。'));
        assert.ok(extPatched.includes('未找到文件 ${f.uri.fsPath} 对应的活动 Tailwind 项目'));
        assert.ok(extPatched.includes('无法排序 Tailwind 类名：${f?.message}'));
        assert.ok(extPatched.includes('请求失败。请查看输出以了解更多信息。'));
        assert.ok(extPatched.includes('查看输出'));
        assert.equal(extPatched.split('"Go to output"').length - 1, 0);
        assert.equal(extPatched.split('"查看输出"').length - 1, 5);
        assert.equal(extPatched.split('"Tailwind CSS Language Mode"').length - 1, 0);
        assert.ok(extPatched.includes('"Tailwind CSS 语言模式"'));
        assert.ok(extPatched.includes('"客户端未运行"'));
        // 协议、命令 id 未变
        assert.ok(extPatched.includes('"tailwindCSS.showOutput"'));
        assert.ok(extPatched.includes('"tailwindCSS.sortSelection"'));
        assert.ok(extPatched.includes('"tailwindCSS.activeTextEditorSupportsClassSorting"'));
        assert.ok(extPatched.includes('"tailwindcss-intellisense"'));
        assert.ok(extPatched.includes('"@/tailwindCSS/sortSelection"'));
        assert.ok(extPatched.includes('tailwindCSS.hasOutputChannel'));

        // 运行期：tailwindServer.js
        const srvPatched = fs.readFileSync(path.join(extDir, 'dist', 'tailwindServer.js'), 'utf8');
        assert.ok(srvPatched.includes('主题配置中不存在屏幕 \'${p.groups.screen}\'。'));
        assert.ok(srvPatched.includes('主题配置中不存在 \'${oH(t)}\'。'));
        assert.ok(srvPatched.includes('你是否想输入 \'${H}\'？'));
        assert.ok(srvPatched.includes('类 \\`${u.className}\\` 可以写成 \\`${p}\\`'));
        assert.ok(srvPatched.includes('title:"提取为新规则"'));
        assert.equal(srvPatched.split('code:"cssConflict"').length, originalServer.toString().split('code:"cssConflict"').length);
        assert.equal(srvPatched.split('code:"invalidApply"').length, originalServer.toString().split('code:"invalidApply"').length);
        assert.equal(srvPatched.split('code:"usedBlocklistedClass"').length, originalServer.toString().split('code:"usedBlocklistedClass"').length);
        assert.ok(srvPatched.includes('Tailwind CSS 无法加载你的配置文件'));
        assert.equal(srvPatched.split('[Tailwind CSS 文档](').length - 1, 21);
        assert.ok(srvPatched.includes('支持整数值，例如 `{utility}-6`'));
        // 模板占位语法仍然完整（字符串数量/长度大致不变）

        const status = getPackStatus(extDir, pack);
        assert.equal(status.applied, true);
        assert.equal(status.partial, false);
        assert.equal(status.compatible, true);

        const again = applyPack(extDir, pack);
        assert.equal(again.ok, true);
        assert.ok(again.files.every((file) => file.status === 'unchanged'), JSON.stringify(again.files));

        const restored = restorePack(extDir, pack);
        assert.equal(restored.ok, true);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'package.json')), originalPkg);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'dist', 'extension.js')), originalExt);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'dist', 'tailwindServer.js')), originalServer);
        assert.equal(getPackStatus(extDir, pack).applied, false);
    } finally {
        fs.rmSync(tempRoot, { recursive: true, force: true });
    }
});

test('Tailwind CSS 规则包格式有效', () => {
    const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'translations', `${TAILWIND_ID}.json`), 'utf8'));
    assert.equal(pack.id, TAILWIND_ID);
    assert.equal(pack.testedVersion, '0.16.0');
    assert.ok(pack.files['dist/extension.js'].edits.every((e) => typeof e.find === 'string' && typeof e.replace === 'string' && e.find.length > 0));
    assert.ok(pack.files['dist/tailwindServer.js'].edits.every((e) => typeof e.find === 'string' && typeof e.replace === 'string' && e.find.length > 0));
    assert.ok(Object.values(pack.manifestTexts).every((v) => /[\u4e00-\u9fff]/.test(v)));
});
