'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { loadPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus } = require('../lib/engine');
const { restorePristine } = require('./helpers');
const { findInstalled } = require('../lib/locator');

const TASKDECK_ID = 'emanuelebartolesi.taskdeck';
const installed = findInstalled(TASKDECK_ID);
const skip = installed ? false : '未安装 TaskDeck 扩展，跳过 TaskDesk 集成测试';

function createVscodeMock() {
    class TreeItem {
        constructor(label, collapsibleState) {
            this.label = label;
            this.collapsibleState = collapsibleState;
        }
    }
    class ThemeIcon {
        constructor(id, color) {
            this.id = id;
            this.color = color;
        }
    }
    class EventEmitter {
        constructor() {
            this.event = () => ({ dispose() {} });
        }
        fire() {}
        dispose() {}
    }
    class ShellExecution {
        constructor(command, args, options) {
            this.command = command;
            this.args = args;
            this.options = options;
        }
    }
    class ProcessExecution {
        constructor(process, args, options) {
            this.process = process;
            this.args = args;
            this.options = options;
        }
    }
    class Task {
        constructor(definition, scope, name, source, execution) {
            this.definition = definition;
            this.scope = scope;
            this.name = name;
            this.source = source;
            this.execution = execution;
        }
    }
    const noopDisposable = () => ({ dispose() {} });
    const watcher = () => ({
        onDidCreate: noopDisposable,
        onDidChange: noopDisposable,
        onDidDelete: noopDisposable,
        dispose() {},
    });
    const workspace = {
        workspaceFolders: [{ uri: { fsPath: '/ws' }, name: 'my-ws' }],
        getConfiguration: () => ({ get: (_key, fallback) => fallback }),
        onDidChangeWorkspaceFolders: noopDisposable,
        onDidChangeConfiguration: noopDisposable,
        createFileSystemWatcher: watcher,
    };
    const window = {
        createTreeView: () => ({
            selection: [],
            description: undefined,
            onDidChangeSelection: noopDisposable,
            dispose() {},
        }),
        createStatusBarItem: () => ({
            show() {},
            hide() {},
            dispose() {},
        }),
        showErrorMessage: () => Promise.resolve(undefined),
        showInformationMessage: () => Promise.resolve(undefined),
        showWarningMessage: () => Promise.resolve(undefined),
        showQuickPick: () => Promise.resolve(undefined),
        showInputBox: () => Promise.resolve(undefined),
        terminals: [],
    };
    const tasks = {
        fetchTasks: () => Promise.resolve([]),
        onDidStartTask: noopDisposable,
        onDidEndTaskProcess: noopDisposable,
        onDidEndTask: noopDisposable,
        executeTask: () => Promise.resolve({}),
    };
    const commands = {
        registerCommand: noopDisposable,
        executeCommand: () => Promise.resolve(),
    };
    return {
        TreeItem,
        ThemeIcon,
        EventEmitter,
        ShellExecution,
        ProcessExecution,
        Task,
        TreeItemCollapsibleState: { None: 0, Collapsed: 1, Expanded: 2 },
        QuickPickItemKind: { Separator: -1 },
        StatusBarAlignment: { Left: 1, Right: 2 },
        TaskScope: { Global: 1, Workspace: 2 },
        workspace,
        window,
        tasks,
        commands,
        Uri: {
            joinPath: (base, ...parts) => ({ fsPath: [base.fsPath, ...parts].join('/') }),
            file: (fsPath) => ({ fsPath }),
        },
        RelativePattern: class {},
        extensions: {
            getExtension: () => undefined,
            onDidChange: noopDisposable,
        },
        ProgressLocation: { Notification: 15 },
        ConfigurationTarget: { Global: 1, Workspace: 2 },
    };
}

function loadExtensionModule(extDir) {
    const entryPath = path.join(extDir, 'out', 'extension.js');
    const extRequire = createRequire(path.join(extDir, 'package.json'));
    const vscode = createVscodeMock();
    const moduleObj = { exports: {} };
    const code = fs.readFileSync(entryPath, 'utf8');
    const factory = new Function('require', 'module', 'exports', '__filename', '__dirname', code);
    factory(
        (id) => (id === 'vscode' ? vscode : extRequire(id)),
        moduleObj,
        moduleObj.exports,
        entryPath,
        path.dirname(entryPath),
    );
    return { exports: moduleObj.exports, vscode };
}

function makeTaskModel(overrides) {
    const label = overrides.label;
    return {
        id: overrides.id,
        label,
        source: overrides.source,
        folderName: overrides.folderName,
        workspacePath: overrides.workspacePath,
        packageManager: overrides.packageManager,
        definitionUri: undefined,
        vscodeTask: {
            name: label,
            source: overrides.source,
            definition: { type: 'shell' },
            execution: undefined,
        },
    };
}

function createGlobalState() {
    const store = new Map();
    return {
        store,
        get(key, defaultValue) {
            return store.has(key) ? store.get(key) : defaultValue;
        },
        update(key, value) {
            store.set(key, value);
            return Promise.resolve();
        },
    };
}

test('TaskDesk 0.17.0 汉化规则包', { skip }, async (t) => {
    const pack = loadPacks().find((item) => item.id === TASKDECK_ID);
    assert.ok(pack, '应存在 TaskDesk 规则包');
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'taskdeck-extzh-'));
    const extDir = path.join(tempRoot, 'taskdeck');
    fs.cpSync(installed.dir, extDir, { recursive: true });
    t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));
    restorePristine(extDir, pack);
    const originalPkg = fs.readFileSync(path.join(extDir, 'package.json'));
    const originalJs = fs.readFileSync(path.join(extDir, 'out', 'extension.js'));

    await t.test('试算校验：规则全部匹配且目标已安装版本一致', () => {
        const dry = applyPack(extDir, pack, { dryRun: true });
        assert.equal(dry.ok, true, JSON.stringify(dry.errors));
        assert.equal(dry.versionMismatch, false);
        assert.deepEqual(
            dry.files.map((file) => [file.file, file.status]),
            [
                ['package.json', 'would-change'],
                ['out/extension.js', 'would-change'],
            ],
        );
        assert.equal(fs.existsSync(path.join(extDir, 'out', 'extension.js.bak')), false);
    });

    await t.test('应用后语法正确、备份为原版、清单只改显示字段', () => {
        const applied = applyPack(extDir, pack);
        assert.equal(applied.ok, true, JSON.stringify(applied.errors));
        const patchedJsPath = path.join(extDir, 'out', 'extension.js');
        const check = spawnSync(process.execPath, ['--check', patchedJsPath], { encoding: 'utf8' });
        assert.equal(check.status, 0, check.stderr);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'package.json.bak')), originalPkg);
        assert.deepEqual(fs.readFileSync(`${patchedJsPath}.bak`), originalJs);

        const pkg = JSON.parse(fs.readFileSync(path.join(extDir, 'package.json'), 'utf8'));
        assert.equal(pkg.description, '管理和启动 VS Code 任务的控制中心。');
        assert.equal(pkg.contributes.views.taskdeck[0].name, '任务');
        assert.equal(pkg.contributes.configuration.title, 'TaskDeck');
        assert.equal(pkg.contributes.commands.length, 20);
        assert.equal(pkg.contributes.commands[0].command, 'taskdeck.refreshTasks');
        assert.equal(pkg.contributes.commands[0].icon, '$(refresh)');
        assert.equal(pkg.contributes.commands[0].title, 'TaskDeck: 刷新任务');
        assert.match(pkg.contributes.configuration.properties['taskdeck.excludeSources'].description, /任务来源类型/);
        assert.equal(pkg.contributes.menus['commandPalette'][0].command, 'taskdeck.refreshTasks');
        assert.equal(pkg.contributes.menus['commandPalette'][1].when, 'false');
        assert.equal(getPackStatus(extDir, pack).applied, true);
    });

    await t.test('逻辑耦合项成对替换，协议标识符原样保留', () => {
        const js = fs.readFileSync(path.join(extDir, 'out', 'extension.js'), 'utf8');
        for (const label of ['收藏', '已固定', '最近', 'npm 脚本', 'Ant 目标']) {
            assert.ok(js.includes(`new TaskTreeItem('${label}'`), `缺少分组创建：${label}`);
            assert.ok(js.includes(`element.label === '${label}'`), `缺少分组比较：${label}`);
        }
        assert.ok(js.includes("new TaskTreeItem('运行中'"));
        assert.ok(js.includes("new TaskTreeItem('任务序列'"));
        assert.ok(js.includes("showWarningMessage(`删除任务序列“${sequence.name}”？`, { modal: true }, '删除')"));
        assert.ok(js.includes("if (confirmation === '删除')"));
        assert.equal((js.match(/element\.label === 'Favorites'/g) || []).length, 0);
        assert.equal((js.match(/element\.label === 'Pinned'/g) || []).length, 0);
        // 协议/逻辑标识符保持英文
        assert.ok(js.includes("t.source === 'npm script'"));
        assert.ok(js.includes("t.source === 'ant'"));
        assert.ok(js.includes("'Workspace': 'workspace-trusted'"));
        assert.ok(js.includes("'npm': 'package'"));
        assert.ok(js.includes("item.contextValue = 'favoriteTask'"));
        assert.ok(js.includes("'taskdeck.taskSequences'"));
        assert.ok(js.includes("status: 'running'"));
        assert.ok(js.includes("entry.status !== 'running'"));
        assert.ok(js.includes("taskdeck.viewMode"));
        // 未汉化的边界项：Ant 默认任务名前缀会进入 task.name / 任务 id，保留原样
        assert.ok(js.includes('`Default: ${antTarget.name}`'));
        // 不再残留未翻译的主要 UI 文案
        assert.equal(js.includes('Select a task to run'), false);
        assert.equal(js.includes('No tasks found'), false);
        assert.equal(js.includes('Right-click to unpin'), false);
    });

    await t.test('运行改后代码：分组树、标签回查、提示文案均正常', async () => {
        const { exports: extExports } = loadExtensionModule(extDir);
        const provider = new extExports.TaskTreeProvider(createGlobalState());
        provider.tasksLoaded = true;
        const favoriteTask = makeTaskModel({ id: 't-fav', label: 'fav-build', source: 'shell', folderName: 'app', workspacePath: '/ws' });
        const pinnedTask = makeTaskModel({ id: 't-pin', label: 'pinned-task', source: 'shell', folderName: 'app', workspacePath: '/ws' });
        const recentTask = makeTaskModel({ id: 't-recent', label: 'recent-task', source: 'shell', folderName: 'app', workspacePath: '/ws' });
        const workspaceTask = makeTaskModel({ id: 't-ws', label: 'tsc', source: 'Workspace', folderName: 'app', workspacePath: '/ws' });
        const npmTask = makeTaskModel({
            id: 't-npm', label: 'dev', source: 'npm script', folderName: '.', workspacePath: '/ws', packageManager: 'pnpm',
        });
        const antTask = makeTaskModel({
            id: 't-ant', label: 'compile', source: 'ant', folderName: 'antproj', workspacePath: '/ws',
        });
        provider.tasks = [favoriteTask, pinnedTask, recentTask, workspaceTask];
        provider.npmScriptTasks = [npmTask];
        provider.antTargetTasks = [antTask];
        provider.favorites = ['t-fav'];
        provider.taskbarPinned = new Set(['t-pin']);
        provider.history = [{
            taskId: 't-recent', label: 'recent-task', runAt: Date.now(), status: 'succeeded', exitCode: 0, durationMs: 1500,
        }];
        provider.taskSequences = [{ id: 'seq1', name: '构建与打包', taskIds: ['t-fav', 't-pin'] }];

        // 来源显示名与内部 source 的双向映射
        for (const [source, label] of [
            ['npm', 'npm'], ['npm script', 'npm 脚本'], ['gulp', 'Gulp'], ['Workspace', '工作区'],
            ['shell', 'Shell'], ['process', '进程'], ['extension', '扩展'], ['ant', 'Ant'], ['other', '其他'],
        ]) {
            assert.equal(provider.getSourceDisplayName(source), label);
            assert.equal(provider.getSourceFromDisplayName(label), source);
        }
        assert.equal(provider.getSourceDisplayName('typescript'), 'Typescript');
        assert.equal(provider.getSourceFromDisplayName('Typescript'), 'typescript');

        // 根分组标签
        const root = await provider.getChildren(undefined);
        assert.deepEqual(
            root.map((item) => item.label),
            ['任务序列', '收藏', '已固定', '最近', 'npm 脚本', 'Ant 目标', '工作区'],
        );

        // 任务序列
        const sequencesGroup = root.find((item) => item.label === '任务序列');
        const sequences = await provider.getChildren(sequencesGroup);
        assert.equal(sequences.length, 1);
        assert.equal(sequences[0].label, '构建与打包');
        assert.equal(sequences[0].description, '2 个任务');
        assert.equal(sequences[0].tooltip, '按顺序运行任务：\n构建与打包');

        // 收藏分组：靠翻译后的 element.label 分支命中
        const favoritesGroup = root.find((item) => item.label === '收藏');
        const favorites = await provider.getChildren(favoritesGroup);
        assert.equal(favorites.length, 1);
        assert.equal(favorites[0].label, 'fav-build');
        assert.equal(favorites[0].contextValue, 'favoriteTask');
        assert.equal(favorites[0].description, 'Shell - app');
        assert.equal(favorites[0].tooltip, 'fav-build (Shell) - app');

        // 已固定 / 最近
        const pinned = await provider.getChildren(root.find((item) => item.label === '已固定'));
        assert.deepEqual(pinned.map((item) => item.label), ['pinned-task']);
        const recent = await provider.getChildren(root.find((item) => item.label === '最近'));
        assert.deepEqual(recent.map((item) => item.label), ['recent-task']);
        assert.match(recent[0].description, /^Shell - app - 成功 · .+ · 1 秒$/);
        assert.match(provider.formatHistoryEntry({ runAt: Date.now(), status: 'failed', exitCode: 2, durationMs: 65000 }), /^失败（退出码 2） · .+ · 1 分 5 秒$/);

        // npm 脚本：分组 → 工作区 → 根包 → 任务
        const npmGroup = root.find((item) => item.label === 'npm 脚本');
        const npmWorkspaceGroups = await provider.getChildren(npmGroup);
        assert.equal(npmWorkspaceGroups.length, 1);
        assert.equal(npmWorkspaceGroups[0].label, 'my-ws');
        const npmPackageGroups = await provider.getChildren(npmWorkspaceGroups[0]);
        assert.equal(npmPackageGroups[0].label, '根包');
        const npmItems = await provider.getChildren(npmPackageGroups[0]);
        assert.equal(npmItems[0].label, 'dev');
        assert.equal(npmItems[0].description, 'pnpm - .');
        assert.equal(npmItems[0].tooltip, 'dev\n来源：npm 脚本\n文件夹：.\n工作区：/ws\n包管理器：pnpm');

        // Ant 目标
        const antGroup = root.find((item) => item.label === 'Ant 目标');
        const antItems = await provider.getChildren(antGroup);
        assert.equal(antItems.length, 1);
        assert.equal(antItems[0].description, 'Ant - antproj');
        assert.equal(antItems[0].tooltip, 'compile\n来源：Ant\n文件夹：antproj\n工作区：/ws');

        // 来源分组：element.label 是中文显示名，需要能反查到内部 source='Workspace'
        const sourceGroup = root.find((item) => item.label === '工作区');
        const sourceItems = await provider.getChildren(sourceGroup);
        assert.equal(sourceItems.length, 1);
        assert.equal(sourceItems[0].label, 'tsc');
        assert.equal(sourceItems[0].description, '工作区 - app');
        assert.equal(sourceItems[0].tooltip, 'tsc (工作区) - app');

        // 任务工具提示
        assert.equal(provider.getTaskTooltip(workspaceTask), 'tsc\n来源：工作区\n文件夹：app\n工作区：/ws');
    });

    await t.test('还原后与原版逐字节一致', () => {
        const restored = restorePack(extDir, pack);
        assert.equal(restored.ok, true);
        assert.deepEqual(restored.files.map((file) => file.status), ['restored', 'restored']);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'package.json')), originalPkg);
        assert.deepEqual(fs.readFileSync(path.join(extDir, 'out', 'extension.js')), originalJs);
        assert.equal(fs.existsSync(path.join(extDir, 'package.json.bak')), false);
        assert.equal(fs.existsSync(path.join(extDir, 'out', 'extension.js.bak')), false);
        assert.equal(getPackStatus(extDir, pack).applied, false);
    });
});
