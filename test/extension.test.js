'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');
const { loadPacks } = require('../lib/packs');
const { findInstalled } = require('../lib/locator');
const { restorePristine } = require('./helpers');

const TASKDECK_ID = 'emanuelebartolesi.taskdeck';
const installed = findInstalled(TASKDECK_ID);
const skip = installed ? false : '未安装 TaskDeck 扩展，跳过扩展入口测试';

function createVscodeMock(targetDir) {
    const commands = new Map();
    const messages = [];
    const logLines = [];
    let listeners = 0;
    const configValues = {
        showNotifications: true,
        extensionIds: [],
    };
    const vscode = {
        StatusBarAlignment: { Right: 2 },
        ProgressLocation: { Notification: 15 },
        window: {
            createStatusBarItem: () => ({ show() {}, hide() {}, dispose() {} }),
            withProgress: async (_options, task) => task({ report() {} }),
            showQuickPick: async () => undefined,
            createOutputChannel: () => ({
                appendLine: (line) => logLines.push(line),
                show() {},
                dispose() {},
            }),
            showErrorMessage: async (message) => {
                messages.push(['error', message]);
                return undefined;
            },
            showInformationMessage: async (message) => {
                messages.push(['info', message]);
                return '稍后';
            },
            showWarningMessage: async (message) => {
                messages.push(['warning', message]);
                return undefined;
            },
        },
        commands: {
            registerCommand: (id, handler) => {
                commands.set(id, handler);
                return { dispose() {} };
            },
            executeCommand: async () => undefined,
        },
        extensions: {
            getExtension: (id) => (id === TASKDECK_ID
                ? { extensionPath: targetDir, packageJSON: { version: '0.17.0' } }
                : undefined),
            // 记录是否注册了“扩展变更”监听：本扩展不应再依赖它触发自动汉化
            onDidChange: () => {
                listeners += 1;
                return { dispose() {} };
            },
        },
        workspace: {
            getConfiguration: () => ({
                get: (key) => configValues[key],
            }),
        },
    };
    return {
        vscode,
        commands,
        messages,
        logLines,
        listenerCount: () => listeners,
    };
}

/**
 * 测试专用的定位器：只认临时副本，不读取真实的扩展目录。
 *
 * 扩展入口在 VS Code 未注册某扩展时，会用 lib/locator 到文件系统里查找，
 * 而它默认读取真实的 ~/.vscode/extensions。若不替换，测试里的“应用 / 还原”
 * 命令会改动运行者真正安装的扩展。
 */
function createTestLocator(targetDir, taskdeckId) {
    return {
        findInstalled: (id) => (id === taskdeckId
            ? { dir: targetDir, version: '0.17.0' }
            : null),
    };
}

test('扩展入口 activate：注册命令、应用与还原生效', { skip }, async (t) => {
    const pack = loadPacks().find((item) => item.id === TASKDECK_ID);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-extension-'));
    const extDir = path.join(tempRoot, 'taskdeck');
    fs.cpSync(installed.dir, extDir, { recursive: true });
    restorePristine(extDir, pack);
    const originalJs = fs.readFileSync(path.join(extDir, 'out', 'extension.js'));
    const originalPkg = fs.readFileSync(path.join(extDir, 'package.json'));
    try {
        const mock = createVscodeMock(extDir);
        const { vscode, commands, messages } = mock;
        const testLocator = createTestLocator(extDir, TASKDECK_ID);
        const locatorPaths = new Set(['./lib/locator', path.join(__dirname, '..', 'lib', 'locator')]);
        const entryPath = path.join(__dirname, '..', 'extension.js');
        const rootRequire = createRequire(entryPath);
        const moduleObj = { exports: {} };
        const code = fs.readFileSync(entryPath, 'utf8');
        const factory = new Function('require', 'module', 'exports', '__filename', '__dirname', code);
        factory(
            (id) => {
                if (id === 'vscode') {
                    return vscode;
                }
                if (locatorPaths.has(id)) {
                    return testLocator;
                }
                return rootRequire(id);
            },
            moduleObj,
            moduleObj.exports,
            entryPath,
            path.dirname(entryPath),
        );
        const context = { subscriptions: [] };
        await moduleObj.exports.activate(context);
        for (const id of ['extZh.apply', 'extZh.restore', 'extZh.reload', 'extZh.status', 'extZh.openConfig', 'extZh.showMenu']) {
            assert.ok(commands.has(id), `应注册命令 ${id}`);
        }
        assert.ok(fs.existsSync(path.join(extDir, 'out', 'extension.js')));

        await commands.get('extZh.apply')();
        const patched = fs.readFileSync(path.join(extDir, 'out', 'extension.js'), 'utf8');
        assert.match(patched, /收藏/);
        assert.equal(fs.readFileSync(path.join(extDir, 'out', 'extension.js.bak')).equals(originalJs), true);
        assert.ok(messages.some(([level, message]) => level === 'info' && message.includes('汉化应用成功')));

        await commands.get('extZh.restore')();
        assert.equal(fs.readFileSync(path.join(extDir, 'out', 'extension.js')).equals(originalJs), true);
        assert.equal(fs.readFileSync(path.join(extDir, 'package.json')).equals(originalPkg), true);
        assert.equal(fs.existsSync(path.join(extDir, 'out', 'extension.js.bak')), false);
        assert.ok(pack);
    } finally {
        fs.rmSync(tempRoot, { recursive: true, force: true });
    }
});

// 加载扩展入口的公共步骤：复制 TaskDesk 为临时副本并还原为原版，返回模拟环境与上下文
async function loadEntry(t) {
    const pack = loadPacks().find((item) => item.id === TASKDECK_ID);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-entry-'));
    const extDir = path.join(tempRoot, 'taskdeck');
    fs.cpSync(installed.dir, extDir, { recursive: true });
    restorePristine(extDir, pack);
    t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));
    const mock = createVscodeMock(extDir);
    const testLocator = createTestLocator(extDir, TASKDECK_ID);
    const locatorPaths = new Set(['./lib/locator', path.join(__dirname, '..', 'lib', 'locator')]);
    const entryPath = path.join(__dirname, '..', 'extension.js');
    const rootRequire = createRequire(entryPath);
    const moduleObj = { exports: {} };
    const factory = new Function('require', 'module', 'exports', '__filename', '__dirname', fs.readFileSync(entryPath, 'utf8'));
    factory(
        (id) => {
            if (id === 'vscode') {
                return mock.vscode;
            }
            if (locatorPaths.has(id)) {
                return testLocator;
            }
            return rootRequire(id);
        },
        moduleObj,
        moduleObj.exports,
        entryPath,
        path.dirname(entryPath),
    );
    const context = { subscriptions: [] };
    await moduleObj.exports.activate(context);
    return { ...mock, extDir, context, entry: moduleObj.exports };
}

test('扩展入口 activate：不做任何自动汉化', { skip }, async (t) => {
    const { extDir, messages, logLines, listenerCount, commands } = await loadEntry(t);
    // 激活后不应有任何改动：文件仍是原版，也没有备份
    assert.equal(fs.existsSync(path.join(extDir, 'out', 'extension.js.bak')), false, '激活时不应自动汉化');
    assert.equal(fs.existsSync(path.join(extDir, 'package.json.bak')), false, '激活时不应自动汉化');
    // 激活本身不弹窗、不写日志
    assert.deepEqual(messages, []);
    assert.deepEqual(logLines, []);
    // 不再监听扩展变更来触发自动汉化
    assert.equal(listenerCount(), 0, '不应注册扩展变更监听');
    assert.deepEqual(
        fs.readdirSync(path.join(__dirname, '..')).filter((name) => name === 'extension.js'),
        ['extension.js'],
    );
    for (const id of ['extZh.apply', 'extZh.restore', 'extZh.reload', 'extZh.status', 'extZh.openConfig', 'extZh.showMenu']) {
        assert.ok(commands.has(id), `应注册命令 ${id}`);
    }
});

test('手动应用但没有需要应用的汉化时：不弹窗，只写入输出面板', { skip }, async (t) => {
    const { commands, messages, logLines, extDir } = await loadEntry(t);
    // 先手动应用一次，使扩展处于“已是最新汉化”的状态
    await commands.get('extZh.apply')();
    assert.ok(messages.some(([level, message]) => level === 'info' && message.includes('汉化应用成功')), '首次应用应提示成功');

    messages.length = 0;
    logLines.length = 0;
    await commands.get('extZh.apply')();
    // 第二次应用没有任何变化：不应再弹窗
    assert.deepEqual(messages, [], '没有变化时不应弹窗');
    assert.ok(logLines.some((line) => line.includes('没有需要应用的汉化')), '应写入输出面板');
    assert.ok(fs.existsSync(path.join(extDir, 'out', 'extension.js.bak')), '已汉化状态不应被破坏');
});

test('手动还原但没有可还原的备份时：不弹窗，只写入输出面板', { skip }, async (t) => {
    const { commands, messages, logLines } = await loadEntry(t);
    await commands.get('extZh.restore')();
    assert.deepEqual(messages, [], '没有备份时不应弹窗');
    assert.ok(logLines.some((line) => line.includes('没有可还原的备份')), '应写入输出面板');
});
