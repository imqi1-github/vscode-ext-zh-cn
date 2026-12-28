'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');
const { loadPacks } = require('../lib/packs');
const { findInstalled } = require('../lib/locator');

const TASKDECK_ID = 'emanuelebartolesi.taskdeck';
const installed = findInstalled(TASKDECK_ID);
const skip = installed ? false : '未安装 TaskDeck 扩展，跳过扩展入口测试';

function createVscodeMock(targetDir) {
    const commands = new Map();
    const messages = [];
    const configValues = {
        autoApplyOnStartup: false,
        autoApplyOnUpdate: false,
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
            onDidChange: () => ({ dispose() {} }),
        },
        workspace: {
            getConfiguration: () => ({
                get: (key) => configValues[key],
            }),
        },
    };
    return { vscode, commands, messages };
}

test('扩展入口 activate：注册命令、应用与还原生效', { skip }, async () => {
    const pack = loadPacks().find((item) => item.id === TASKDECK_ID);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'extzh-extension-'));
    const extDir = path.join(tempRoot, 'taskdeck');
    fs.cpSync(installed.dir, extDir, { recursive: true });
    const originalJs = fs.readFileSync(path.join(extDir, 'out', 'extension.js'));
    const originalPkg = fs.readFileSync(path.join(extDir, 'package.json'));
    try {
        const { vscode, commands, messages } = createVscodeMock(extDir);
        const entryPath = path.join(__dirname, '..', 'extension.js');
        const rootRequire = createRequire(entryPath);
        const moduleObj = { exports: {} };
        const code = fs.readFileSync(entryPath, 'utf8');
        const factory = new Function('require', 'module', 'exports', '__filename', '__dirname', code);
        factory(
            (id) => (id === 'vscode' ? vscode : rootRequire(id)),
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
