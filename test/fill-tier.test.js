'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus } = require('../lib/engine');
const { findInstalled } = require('../lib/locator');
const { collectManifestStrings } = require('../scripts/lib/manifest-index');

/**
 * 在临时副本上：试算 → 应用 → 关键断言 → 幂等 → 还原逐字节一致。
 * 与 test/helpers.js 的 copyAndApply 的区别：这里的规则包会合并进扩展已有的
 * package.nls.zh-cn.json / l10n bundle（已存在的文件被修改而非新建），因此还原校验
 * 需要覆盖这些文件，并确认引擎为它们建立了 .bak。
 */
function withCopy(t, id, fn) {
    const installed = findInstalled(id);
    if (!installed) {
        t.skip(`未安装 ${id}`);
        return;
    }
    const pack = loadPacks().find((item) => item.id === id);
    assert.ok(pack, `应存在 ${id} 规则包`);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fill-tier-'));
    const extDir = path.join(tempRoot, id.replace(/[^a-z0-9]/gi, '_'));
    fs.cpSync(installed.dir, extDir, { recursive: true });
    t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));
    // 已安装的扩展可能已被汉化（同目录下有 .bak）。测试需要以原版为起点，
    // 因此把每个 .bak 还原为现场文件，并清掉引擎的新建标记。
    const l10nDir = (() => {
        const pkg = JSON.parse(fs.readFileSync(path.join(extDir, 'package.json'), 'utf8'));
        return typeof pkg.l10n === 'string' && pkg.l10n ? pkg.l10n.replace(/^\.\/|\/$/g, '') : 'l10n';
    })();
    const relative = [
        'package.json',
        'package.nls.zh-cn.json',
        `${l10nDir}/bundle.l10n.zh-cn.json`,
        ...Object.keys(pack.files || {}),
    ];
    const exists = (rel) => fs.existsSync(path.join(extDir, ...rel.split('/')));
    // 只还原本规则包涉及的文件：其他扩展（如 Claude Code 的非官方汉化包）
    // 也会在同目录留下 .bak，那些不属于本工具，不能动。
    for (const rel of relative) {
        const backup = path.join(extDir, ...rel.split('/')) + '.bak';
        if (fs.existsSync(backup)) {
            fs.copyFileSync(backup, backup.slice(0, -4));
        }
        const marker = path.join(extDir, ...rel.split('/')) + '.extzh-created';
        if (fs.existsSync(marker)) {
            fs.rmSync(marker);
        }
    }

    const before = {};
    for (const rel of relative) {
        if (exists(rel)) {
            before[rel] = fs.readFileSync(path.join(extDir, ...rel.split('/')));
        }
    }
    const read = (rel) => fs.readFileSync(path.join(extDir, ...rel.split('/')), 'utf8');

    assert.equal(installed.version, pack.testedVersion, `${id} 安装版本与 testedVersion 不一致`);
    const dry = applyPack(extDir, pack, { dryRun: true });
    assert.equal(dry.ok, true, JSON.stringify(dry.errors));

    const applied = applyPack(extDir, pack);
    assert.equal(applied.ok, true, JSON.stringify(applied.errors));
    for (const rel of Object.keys(pack.files || {})) {
        if (!rel.endsWith('.js')) {
            continue;
        }
        const check = spawnSync(process.execPath, ['--check', path.join(extDir, ...rel.split('/'))], { encoding: 'utf8' });
        assert.equal(check.status, 0, `${rel}: ${check.stderr}`);
    }

    fn({ extDir, pack, read, exists });

    const again = applyPack(extDir, pack);
    assert.equal(again.ok, true);
    assert.ok(again.files.every((x) => x.status === 'unchanged'), JSON.stringify(again.files));
    assert.equal(getPackStatus(extDir, pack).applied, true, '应用后应判定为已汉化');

    const restored = restorePack(extDir, pack);
    assert.equal(restored.ok, true, JSON.stringify(restored.files));
    for (const [rel, bytes] of Object.entries(before)) {
        assert.ok(exists(rel), `还原后 ${rel} 应仍然存在`);
        assert.deepEqual(fs.readFileSync(path.join(extDir, ...rel.split('/'))), bytes, `${rel} 应逐字节恢复`);
    }
    assert.equal(getPackStatus(extDir, pack).applied, false);
}

test('Data Wrangler 1.24.3：补官方 nls/l10n 缺口 + Webview 字符串表', async (t) => {
    withCopy(t, 'ms-toolsai.datawrangler', ({ pack, read, exists }) => {
        assert.equal(Object.keys(pack.packageNlsZhCn).length, 27);
        assert.equal(Object.keys(pack.l10nBundleZhCn).length, 8);

        // 官方已有的译文保留，缺口补上
        const nls = JSON.parse(read('package.nls.zh-cn.json'));
        assert.equal(nls['command.dataWrangler.previewOperation.title'], '执行操作');
        assert.equal(nls['configuration.dataWrangler.defaultViewingFilterOptions.basic'], '基本模式');
        assert.equal(nls['configuration.dataWrangler.outputRenderer.enabledTypes.builtins.list.description'], '列表');

        const l10n = JSON.parse(read('l10n/bundle.l10n.zh-cn.json'));
        assert.equal(l10n['- read only'], '- 只读');
        assert.equal(l10n['Data viewer'], '数据查看器');
        assert.equal(l10n['Reload VS Code'], '重新加载 VS Code');

        // 扩展已有的 l10n 字段不应被改写
        const pkg = JSON.parse(read('package.json'));
        assert.equal(pkg.l10n, './l10n');

        // Webview 字符串表：所有 bundle 同步替换
        const grid = read('out/dataWranglerGrid.bundle.js');
        assert.ok(grid.includes('OperationRename:"重命名列"'));
        assert.ok(grid.includes('AcceptCodeButtonText:"应用"'));
        assert.ok(grid.includes('HeaderContextMenuGridOperationSortAscending:"升序排序"'));
        assert.ok(grid.includes('OperationSortAscending:"升序排序"'));
        assert.ok(!grid.includes('OperationRename:"Rename column"'));
        // 同一文案在多个 UI 位置出现（TargetDisabledIndexColumn 2 处）应全部替换
        assert.equal(grid.split('TargetDisabledIndexColumn:"此操作不允许使用索引列"').length - 1, 2);
        // True/False 等数据值保持原样
        assert.ok(grid.includes('QuickInsightsTrueLabel:"True"'));
        for (const rel of Object.keys(pack.files)) {
            assert.ok(read(rel).includes('OperationRename:"重命名列"'), `${rel} 应包含译文`);
        }

        // 占位符必须保留
        const { countTableEntries: _unused } = {};
        void _unused;
        const zh = read('out/dataWranglerGrid.bundle.js');
        assert.ok(zh.includes('OperationScaleDescription:"将列 {0} 缩放到 {1} 到 {2} 之间"'));
        assert.ok(exists('out/dataWranglerGrid.bundle.js.bak'));
    });
});

test('vscode-pets 1.37.0：补官方 nls 缺口', async (t) => {
    withCopy(t, 'tonybaloney.vscode-pets', ({ pack, read }) => {
        const nls = JSON.parse(read('package.nls.zh-cn.json'));
        assert.equal(Object.keys(pack.packageNlsZhCn).length, 21);
        assert.equal(nls['vscode-pets.petColor.brown_tabby'], '棕色虎斑');
        assert.equal(nls['vscode-pets.petColor.calico'], '三花色');
        assert.equal(nls['vscode-pets.petType.monkey'], '猴子');
        assert.equal(nls['vscode-pets.theme.library'], '图书馆');
        // 官方已有译文保留，仅修正一处错译
        assert.equal(nls['vscode-pets.petColor.black'], '黑色');
        assert.equal(nls['vscode-pets.petType.dog'], '狗');
        assert.equal(nls['vscode-pets.petType.cat'], '猫');
        assert.equal(Object.keys(nls).length, 97);
        assert.equal(pack.files, undefined, 'vscode-pets 只补 nls，不改 JS');
    });
});

test('Markdown All in One 3.6.3：补官方 nls 缺口 + 运行期提示', async (t) => {
    withCopy(t, 'yzhang.markdown-all-in-one', ({ pack, read }) => {
        const nls = JSON.parse(read('package.nls.zh-cn.json'));
        assert.equal(Object.keys(pack.packageNlsZhCn).length, 6);
        assert.equal(nls['command.editing.toggleBold'], '切换粗体');
        assert.equal(nls['command.checkTaskList'], '切换任务列表');
        assert.equal(nls['config.print.pureHtml.description'], '将当前文档打印为纯 HTML（不包含任何样式表）。');
        assert.equal(Object.keys(nls).length, 69);
        assert.equal(nls['command.toc.create.title'], '创建目录');

        const js = read('dist/node/main.js');
        assert.ok(js.includes('"不能使用当前文件夹之外的路径"'));
        assert.ok(js.includes('prompt:"请指定输出文件夹"'));
        assert.ok(js.includes('`设置“markdown.extension.${t}”已弃用。`'));
        assert.ok(!js.includes('"Cannot use a path outside the current folder"'));
    });
});

test('Docker DX 0.19.2：清单 + label 片段 + 运行期通知', async (t) => {
    withCopy(t, 'docker.docker', ({ pack, read }) => {
        const pkg = JSON.parse(read('package.json'));
        // 清单显示字段全部有译文
        const missing = collectManifestStrings(pkg).filter((text) => !/[\u4e00-\u9fff]/.test(text));
        assert.deepEqual(missing, ['Docker DX'], '除品牌名外不应有未翻译的清单文案');
        assert.equal(pkg.contributes.commands[0].title, '使用 Bake 构建');
        assert.equal(pkg.contributes.commands[1].title, '使用 Docker Scout 扫描 CVE 漏洞');
        assert.equal(pkg.contributes.debuggers[0].configurationAttributes.launch.properties.target.description, '要构建的目标构建阶段。');
        // label 不在引擎白名单内，由 package.json 片段规则翻译
        assert.equal(pkg.contributes.debuggers[0].label, 'Docker: 构建');
        assert.equal(pkg.contributes.debuggers[0].configurationSnippets[0].label, 'Docker: 构建');
        assert.equal(pkg.contributes.debuggers[0].initialConfigurations[0].name, 'Docker：构建');
        // 协议字段不能被改动
        assert.equal(pkg.contributes.debuggers[0].type, 'dockerfile');
        assert.equal(pkg.contributes.commands[0].command, 'dockerLspClient.bake.build');

        const js = read('dist/extension.js');
        // 按钮文字与其比较同步替换
        assert.equal(js.split('"不再提示"').length - 1, 6);
        assert.equal(js.split('"打开 Docker Desktop"').length - 1, 2);
        assert.equal(js.split('"安装 Docker Desktop"').length - 1, 2);
        assert.ok(js.includes('showInformationMessage("Docker 未运行。如需 Dockerfile 相关帮助，请启动 Docker。","不再提示","打开 Docker Desktop")'));
        assert.equal(js.split("\"Don't show again\"").length - 1, 0);
        // 用于识别错误类型的字符串必须保持原样
        assert.ok(js.includes('"Connection to server got closed. Server will not be restarted."===e'));
        assert.ok(js.includes('"Server initialization failed."===e'));
        assert.ok(js.includes('"retry"===t.id'));
    });
});

test('Claude Code for VS Code 2.1.358：只改 extension.js，按钮与比较同步', async (t) => {
    withCopy(t, 'anthropic.claude-code', ({ pack, read, exists }) => {
        assert.deepEqual(Object.keys(pack.files), ['extension.js'], '不应触碰 package.json 与 webview');
        assert.equal(pack.manifestTexts, undefined);

        const js = read('extension.js');
        for (const label of ['打开', '允许', '执行', '结束通话', '停止 Claude Code', '安装扩展', '不再显示', '结束另一个会话']) {
            // 显示处 + 比较处，各一处
            assert.equal(js.split(`"${label}"`).length - 1, 2, `按钮“${label}”应恰好出现 2 次`);
            assert.ok(js.includes(`=== "${label}"`) || js.includes(`===${JSON.stringify(label)}`), `按钮“${label}”的比较应同步替换`);
        }
        assert.ok(js.includes('?.label==="执行"'));
        assert.equal(js.split('"Open"').length - 1, 0);
        assert.equal(js.split('"Execute"').length - 1, 0);
        assert.ok(js.includes('"没有已打开的 Claude Code 会话。请先打开一个。"'));
        assert.ok(js.includes('`MCP 服务器启动失败：${l}`'));
        assert.equal(js.split('MCP 服务器启动失败').length - 1, 3);
        assert.ok(!js.includes('Failed to start MCP server: ${'), 'MCP 失败通知应全部翻译');
    });
});

test('引擎：package.json 的片段规则与清单显示字段翻译同时生效', (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-manifest-edits-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const pkg = {
        name: 'demo-label',
        publisher: 'demo',
        version: '1.0.0',
        contributes: {
            commands: [{ command: 'demo.cmd', title: 'Do Thing' }],
            debuggers: [{ type: 'demo', label: 'Demo: Thing' }],
        },
    };
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
    const pack = {
        id: 'demo.demo-label',
        testedVersion: '1.0.0',
        manifestTexts: { 'Do Thing': '执行操作' },
        files: { 'package.json': { edits: [{ find: '"label": "Demo: Thing"', replace: '"label": "演示：操作"' }] } },
    };

    const applied = applyPack(dir, pack);
    assert.equal(applied.ok, true, JSON.stringify(applied.errors));
    const out = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    assert.equal(out.contributes.commands[0].title, '执行操作', '清单翻译不应被片段规则覆盖');
    assert.equal(out.contributes.debuggers[0].label, '演示：操作');
    assert.equal(out.contributes.debuggers[0].type, 'demo');
});

test('引擎：规则不产生改动的文件不影响“已汉化”判定', (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-noop-file-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const pkg = { name: 'demo-noop', publisher: 'demo', version: '1.0.0', main: './out/extension.js', l10n: './l10n' };
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
    fs.mkdirSync(path.join(dir, 'out'));
    fs.writeFileSync(path.join(dir, 'out', 'extension.js'), "require('vscode').window.showInformationMessage('Hello');\n");
    // l10n 字段已存在且没有清单译文：规则对 package.json 不产生任何改动
    const pack = {
        id: 'demo.demo-noop',
        testedVersion: '1.0.0',
        l10nBundleZhCn: { Hello: '你好' },
        files: { 'out/extension.js': { edits: [{ find: "'Hello'", replace: "'你好'" }] } },
    };

    assert.equal(getPackStatus(dir, pack).applied, false);
    const applied = applyPack(dir, pack);
    assert.equal(applied.ok, true, JSON.stringify(applied.errors));
    assert.equal(fs.existsSync(path.join(dir, 'package.json.bak')), false, '未改动的 package.json 不应有备份');
    const status = getPackStatus(dir, pack);
    assert.equal(status.applied, true, '不应因 package.json 没有备份而判为部分汉化');
    assert.equal(status.partial, false);
    assert.equal(status.backupStates.find((s) => s.file === 'package.json').needsPatch, false);

    assert.equal(restorePack(dir, pack).ok, true);
    assert.equal(getPackStatus(dir, pack).applied, false);
});

test("引擎：problemMatchers / problemPatterns 的 name 是协议标识符，不翻译", (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "extzh-ident-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const pkg = {
        name: "demo-ident",
        publisher: "demo",
        version: "1.0.0",
        contributes: {
            // category 用一个与标识符不同的值，避免它经正常途径进入待译清单而干扰断言
            commands: [{ command: "demo.build", title: "Build", category: "Demo" }],
            views: { explorer: [{ id: "demo.view", name: "Build" }] },
            problemMatchers: [{ name: "rustc", owner: "rustc" }],
            problemPatterns: [{ name: "rustc", regexp: ".*" }],
        },
    };
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
    // 规则包里特意带上这几个值的译文，引擎也必须忽略标识符字段
    const pack = {
        id: "demo.demo-ident",
        testedVersion: "1.0.0",
        manifestTexts: { Build: "构建", Demo: "演示", rustc: "不应出现的译文" },
    };

    const applied = applyPack(dir, pack);
    assert.equal(applied.ok, true, JSON.stringify(applied.errors));
    const out = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    assert.equal(out.contributes.commands[0].title, "构建");
    assert.equal(out.contributes.views.explorer[0].name, "构建");
    assert.equal(out.contributes.problemMatchers[0].name, "rustc", "problemMatcher.name 被 tasks.json 以 $rustc 引用，不能翻译");
    assert.equal(out.contributes.problemPatterns[0].name, "rustc");

    // 清单采集工具也不应把它们收进待译清单
    const { collectManifestStrings } = require("../scripts/lib/manifest-index");
    const collected = collectManifestStrings(JSON.parse(fs.readFileSync(path.join(dir, "package.json.bak"), "utf8")));
    assert.ok(collected.includes("Build"));
    assert.equal(collected.includes("rustc"), false);
});
