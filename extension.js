'use strict';

const vscode = require('vscode');
const ConfigManager = require('./lib/config');
const { loadPacks, selectPacks } = require('./lib/packs');
const { applyPack, restorePack, getPackStatus } = require('./lib/engine');
const locator = require('./lib/locator');

let busy = false;

function resolveTarget(pack) {
    const extension = vscode.extensions.getExtension(pack.id);
    if (extension) {
        return {
            dir: extension.extensionPath,
            version: (extension.packageJSON && extension.packageJSON.version) || '0.0.0',
        };
    }
    const found = locator.findInstalled(pack.id);
    if (found) {
        return { dir: found.dir, version: found.version };
    }
    return null;
}

function enabledPacks(config) {
    const ids = config.get('extensionIds') || [];
    return selectPacks(loadPacks(), { ids });
}

async function applyAll(config, options = {}) {
    if (busy) {
        return null;
    }
    busy = true;
    try {
        const packs = enabledPacks(config);
        if (packs.length === 0) {
            return { packs: [], applied: [], failed: [], skipped: [] };
        }
        const results = [];
        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: '扩展汉化',
                cancellable: false,
            },
            async (progress) => {
                for (const pack of packs) {
                    const name = pack.displayName || pack.id;
                    const target = resolveTarget(pack);
                    if (!target) {
                        results.push({ pack, skipped: true, reason: '未安装' });
                        continue;
                    }
                    if (options.silent && !options.force) {
                        const status = getPackStatus(target.dir, pack);
                        if (status.applied) {
                            results.push({ pack, target, skipped: true, reason: '已汉化' });
                            continue;
                        }
                    }
                    progress.report({ message: `正在处理 ${name}…` });
                    if (options.force) {
                        restorePack(target.dir, pack);
                    }
                    const result = applyPack(target.dir, pack);
                    results.push({ pack, target, result });
                }
            },
        );
        const applied = results.filter((item) => item.result && item.result.ok
            && item.result.files.some((file) => file.status === 'applied'));
        const failed = results.filter((item) => item.result && !item.result.ok);
        const skipped = results.filter((item) => item.skipped);
        return { packs, results, applied, failed, skipped };
    } finally {
        busy = false;
    }
}

async function restoreAll(config) {
    if (busy) {
        return null;
    }
    busy = true;
    try {
        const packs = enabledPacks(config);
        const restored = [];
        const failed = [];
        for (const pack of packs) {
            const target = resolveTarget(pack);
            if (!target) {
                continue;
            }
            const result = restorePack(target.dir, pack);
            if (!result.ok) {
                failed.push({ pack, result });
            } else if (result.files.some((file) => file.status === 'restored')) {
                restored.push({ pack, target, result });
            }
        }
        return { restored, failed };
    } finally {
        busy = false;
    }
}

function errorText(failed) {
    return failed
        .map(({ pack, result }) => {
            const messages = (result.errors || []).map((error) => `${error.file}: ${error.message}`);
            return `${pack.displayName || pack.id}（${messages.join('；') || '未知错误'}）`;
        })
        .join('\n');
}

async function offerReload(message, isError = false) {
    const choice = isError
        ? await vscode.window.showErrorMessage(message, '重新加载窗口', '稍后')
        : await vscode.window.showInformationMessage(message, '重新加载窗口', '稍后');
    if (choice === '重新加载窗口') {
        await vscode.commands.executeCommand('workbench.action.reloadWindow');
    }
}

async function statusQuickPick() {
    const config = new ConfigManager(vscode);
    const packs = enabledPacks(config);
    const items = packs.map((pack) => {
        const name = pack.displayName || pack.id;
        const target = resolveTarget(pack);
        if (!target) {
            return {
                label: `$(circle-slash) ${name}`,
                description: '未安装',
                detail: `${pack.id} 未在当前 VS Code 中找到`,
            };
        }
        const status = getPackStatus(target.dir, pack);
        const stateLabel = status.applied ? '已汉化' : status.partial ? '部分汉化' : '未汉化';
        const icon = status.applied ? '$(check)' : status.partial ? '$(warning)' : '$(circle-outline)';
        const versionNote = status.versionMismatch
            ? `（规则针对 ${pack.testedVersion}，已安装 ${status.version}，规则校验${status.compatible ? '通过' : '失败'}）`
            : `（规则版本 ${pack.testedVersion}）`;
        const fileState = status.backupStates
            .map((entry) => `${entry.file}${entry.hasBackup ? '[已备份]' : ''}${entry.hasFile ? '' : '[缺失]'}`)
            .join('，');
        let detail = `${target.dir} · ${fileState}`;
        if (!status.compatible) {
            detail = `规则不兼容：${status.errors.map((error) => `${error.file}: ${error.message}`).join('；')}`;
        }
        return {
            label: `${icon} ${name} · ${stateLabel}`,
            description: `v${target.version} ${versionNote}`,
            detail,
        };
    });
    if (items.length === 0) {
        vscode.window.showInformationMessage('translations/ 下没有可用的汉化规则包。');
        return;
    }
    await vscode.window.showQuickPick(items, { placeHolder: '扩展汉化状态' });
}

async function activate(context) {
    const config = new ConfigManager(vscode);

    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.text = '$(globe) 扩展汉化';
    statusBarItem.tooltip = '扩展汉化：点击显示命令';
    statusBarItem.command = 'extZh.showMenu';
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);

    context.subscriptions.push(vscode.commands.registerCommand('extZh.showMenu', async () => {
        const pick = await vscode.window.showQuickPick(
            [
                { label: '$(check) 应用扩展汉化', description: '把 translations/ 下的规则应用到已安装扩展', command: 'extZh.apply' },
                { label: '$(history) 重新加载汉化', description: '从备份还原后重新应用全部规则', command: 'extZh.reload' },
                { label: '$(discard) 还原扩展原版', description: '把已汉化的文件还原为原版', command: 'extZh.restore' },
                { label: '$(list-unordered) 查看汉化状态', description: '查看每个规则包的安装版本与汉化状态', command: 'extZh.status' },
                { label: '$(gear) 打开设置', description: '打开扩展汉化器设置', command: 'extZh.openConfig' },
                { label: '$(window) 重启窗口', description: '重新加载 VS Code 窗口', command: 'workbench.action.reloadWindow' },
            ],
            { placeHolder: '扩展汉化' },
        );
        if (pick) {
            await vscode.commands.executeCommand(pick.command);
        }
    }));

    context.subscriptions.push(vscode.commands.registerCommand('extZh.apply', async () => {
        let summary;
        try {
            summary = await applyAll(config, { silent: false });
        } catch (error) {
            vscode.window.showErrorMessage(`应用扩展汉化失败：${error.message}`);
            console.error(error);
            return;
        }
        if (!summary) {
            return;
        }
        if (summary.packs.length === 0) {
            vscode.window.showWarningMessage('translations/ 下没有可用的汉化规则包。');
            return;
        }
        if (summary.failed.length > 0) {
            await offerReload(`部分扩展汉化失败：\n${errorText(summary.failed)}`, true);
        }
        if (summary.applied.length > 0) {
            const names = summary.applied.map(({ pack, target }) => `${pack.displayName || pack.id} ${target.version}`);
            const message = `汉化应用成功：${names.join('、')}。需要重新加载窗口后生效。`;
            if (config.get('showNotifications')) {
                await offerReload(message);
            }
        } else if (summary.failed.length === 0) {
            const reasons = summary.skipped.map(({ pack, reason }) => `${pack.displayName || pack.id}（${reason}）`);
            const upToDate = summary.results
                .filter(({ result }) => result && result.ok
                    && result.files.every((file) => file.status === 'unchanged' || file.status === 'no-change'))
                .map(({ pack, target }) => `${pack.displayName || pack.id} ${target.version}`);
            const parts = [];
            if (reasons.length > 0) {
                parts.push(`未安装或已跳过：${reasons.join('、')}`);
            }
            if (upToDate.length > 0) {
                parts.push(`已是最新汉化：${upToDate.join('、')}`);
            }
            const message = parts.length > 0
                ? `没有需要应用的汉化（${parts.join('；')}）。`
                : '没有可应用的汉化。';
            if (config.get('showNotifications')) {
                vscode.window.showInformationMessage(message);
            }
        }
    }));

    context.subscriptions.push(vscode.commands.registerCommand('extZh.reload', async () => {
        let summary;
        try {
            summary = await applyAll(config, { silent: false, force: true });
        } catch (error) {
            vscode.window.showErrorMessage(`重新应用扩展汉化失败：${error.message}`);
            console.error(error);
            return;
        }
        if (!summary) {
            return;
        }
        if (summary.failed.length > 0) {
            await offerReload(`部分扩展汉化失败：\n${errorText(summary.failed)}`, true);
            return;
        }
        if (summary.applied.length > 0) {
            const names = summary.applied.map(({ pack, target }) => `${pack.displayName || pack.id} ${target.version}`);
            await offerReload(`已重新应用汉化：${names.join('、')}。需要重新加载窗口后生效。`);
        } else if (summary.packs.length === 0) {
            vscode.window.showWarningMessage('translations/ 下没有可用的汉化规则包。');
        } else {
            vscode.window.showInformationMessage('没有可重新应用的汉化（目标扩展未安装或未产生变化）。');
        }
    }));

    context.subscriptions.push(vscode.commands.registerCommand('extZh.restore', async () => {
        let summary;
        try {
            summary = await restoreAll(config);
        } catch (error) {
            vscode.window.showErrorMessage(`还原扩展原版失败：${error.message}`);
            console.error(error);
            return;
        }
        if (!summary) {
            return;
        }
        if (summary.failed.length > 0) {
            await offerReload(`部分扩展还原失败：\n${errorText(summary.failed)}`, true);
            return;
        }
        if (summary.restored.length > 0) {
            const names = summary.restored.map(({ pack }) => pack.displayName || pack.id);
            await offerReload(`已还原为原版：${names.join('、')}。需要重新加载窗口后生效。`);
        } else if (config.get('showNotifications')) {
            vscode.window.showInformationMessage('没有可还原的备份文件（扩展可能尚未汉化）。');
        }
    }));

    context.subscriptions.push(vscode.commands.registerCommand('extZh.status', async () => {
        try {
            await statusQuickPick();
        } catch (error) {
            vscode.window.showErrorMessage(`读取汉化状态失败：${error.message}`);
            console.error(error);
        }
    }));

    context.subscriptions.push(vscode.commands.registerCommand('extZh.openConfig', () => {
        vscode.commands.executeCommand('workbench.action.openSettings', 'extZh');
    }));

    vscode.extensions.onDidChange(() => {
        if (!config.get('autoApplyOnUpdate')) {
            return;
        }
        setTimeout(() => {
            autoApplySilent(config);
        }, 1000);
    });

    if (config.get('autoApplyOnStartup')) {
        setTimeout(() => {
            autoApplySilent(config);
        }, 2000);
    }
}

async function autoApplySilent(config) {
    let summary;
    try {
        summary = await applyAll(config, { silent: true });
    } catch (error) {
        vscode.window.showErrorMessage(`自动应用扩展汉化失败：${error.message}`);
        console.error(error);
        return;
    }
    if (!summary) {
        return;
    }
    if (summary.failed.length > 0) {
        vscode.window.showErrorMessage(`自动应用扩展汉化失败：${errorText(summary.failed)}`);
    }
    if (summary.applied.length > 0) {
        const names = summary.applied.map(({ pack, target }) => `${pack.displayName || pack.id} ${target.version}`);
        await offerReload(`已自动应用扩展汉化：${names.join('、')}。重新加载窗口后生效。`);
    }
}

function deactivate() {
    // 无需清理
}

module.exports = { activate, deactivate };
