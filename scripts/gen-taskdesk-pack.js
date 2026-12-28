'use strict';
// 一次性生成 TaskDesk 规则包（生成后可直接手工维护 translations/...json）
const fs = require('fs');
const path = require('path');

const edits = [];
const add = (find, replace, count = 1) => edits.push({ find, replace, count });

// 1. 注入显示辅助函数（来源标签映射/状态文案映射）
add(
`const NO_REPOSITORY_KEY = 'global';`,
`const NO_REPOSITORY_KEY = 'global';
const TASKDECK_SOURCE_LABELS = Object.freeze({
    'npm': 'npm',
    'npm script': 'npm 脚本',
    'gulp': 'Gulp',
    'grunt': 'Grunt',
    'jake': 'Jake',
    'Workspace': '工作区',
    'shell': 'Shell',
    'process': '进程',
    'extension': '扩展',
    'ant': 'Ant',
    'other': '其他'
});
function taskdeckSourceLabel(source) {
    if (Object.prototype.hasOwnProperty.call(TASKDECK_SOURCE_LABELS, source)) {
        return TASKDECK_SOURCE_LABELS[source];
    }
    return typeof source === 'string' && source ? source.charAt(0).toUpperCase() + source.slice(1) : '';
}
function taskdeckSourceFromLabel(displayName) {
    for (const [source, label] of Object.entries(TASKDECK_SOURCE_LABELS)) {
        if (label === displayName) {
            return source;
        }
    }
    return typeof displayName === 'string' ? displayName.toLowerCase() : displayName;
}
function taskdeckStatusText(status) {
    switch (status) {
        case 'succeeded': return '成功';
        case 'failed': return '失败';
        case 'terminated': return '已停止';
        case 'running': return '正在运行';
        case 'interrupted': return '已中断';
        case 'completed': return '已完成';
        default: return status ?? '已完成';
    }
}`,
);

// 2. TaskTreeItem：工具提示/描述里的来源显示名
add(
`            this.tooltip = \`\${taskModel.label} (\${taskModel.source})\${taskModel.folderName ? \` - \${taskModel.folderName}\` : ''}\`;
            this.description = taskModel.source + (taskModel.folderName ? \` - \${taskModel.folderName}\` : '');`,
`            this.tooltip = \`\${taskModel.label} (\${taskdeckSourceLabel(taskModel.source)})\${taskModel.folderName ? \` - \${taskModel.folderName}\` : ''}\`;
            this.description = taskdeckSourceLabel(taskModel.source) + (taskModel.folderName ? \` - \${taskModel.folderName}\` : '');`,
);

// 3. 任务序列节点描述/工具提示
add(
`            this.description = \`\${options.taskSequence.taskIds.length} tasks\`;
            this.tooltip = \`Runs tasks in order:\\n\${options.taskSequence.name}\`;`,
`            this.description = \`\${options.taskSequence.taskIds.length} 个任务\`;
            this.tooltip = \`按顺序运行任务：\\n\${options.taskSequence.name}\`;`,
);

// 4. 仓库分组任务描述
add(
`        item.description = [task.source === 'npm script' ? task.packageManager ?? 'npm' : task.source, packagePath]`,
`        item.description = [task.source === 'npm script' ? task.packageManager ?? 'npm' : taskdeckSourceLabel(task.source), packagePath]`,
);

// 5. 运行中任务节点
add(
`                    item.description = \`Started \${new Date(runningTask.startedAt).toLocaleTimeString()}\`;
                    item.tooltip = \`\${runningTask.task.label}\\nRunning since \${new Date(runningTask.startedAt).toLocaleString()}\`;`,
`                    item.description = \`开始于 \${new Date(runningTask.startedAt).toLocaleTimeString()}\`;
                    item.tooltip = \`\${runningTask.task.label}\\n自 \${new Date(runningTask.startedAt).toLocaleString()} 起运行\`;`,
);

// 6. 最近任务描述里的来源
add(
`                    item.description = \`\${task.source}\${task.folderName ? \` - \${task.folderName}\` : ''} - \${this.formatHistoryEntry(historyEntry)}\`;`,
`                    item.description = \`\${taskdeckSourceLabel(task.source)}\${task.folderName ? \` - \${task.folderName}\` : ''} - \${this.formatHistoryEntry(historyEntry)}\`;`,
);

// 7. Ant 目标提示与描述
add(
`                    const tooltipParts = [
                        \`\${task.label}\`,
                        \`Source: \${task.source}\`,
                    ];
                    if (task.folderName) {
                        tooltipParts.push(\`Folder: \${task.folderName}\`);
                    }
                    if (task.workspacePath) {
                        tooltipParts.push(\`Workspace: \${task.workspacePath}\`);
                    }
                    item.tooltip = tooltipParts.join('\\n');
                    // Enhanced description
                    const descriptionParts = [task.source];`,
`                    const tooltipParts = [
                        \`\${task.label}\`,
                        \`来源：\${taskdeckSourceLabel(task.source)}\`,
                    ];
                    if (task.folderName) {
                        tooltipParts.push(\`文件夹：\${task.folderName}\`);
                    }
                    if (task.workspacePath) {
                        tooltipParts.push(\`工作区：\${task.workspacePath}\`);
                    }
                    item.tooltip = tooltipParts.join('\\n');
                    // Enhanced description
                    const descriptionParts = [taskdeckSourceLabel(task.source)];`,
);

// 8. npm 工作区兜底标签
add(
`            const label = folder?.name ?? (workspacePath ? path.basename(workspacePath) : 'Workspace');`,
`            const label = folder?.name ?? (workspacePath ? path.basename(workspacePath) : '工作区');`,
);

// 9. 根包标签
add(
`            const label = packagePath === '.' ? 'Root package' : packagePath;`,
`            const label = packagePath === '.' ? '根包' : packagePath;`,
);

// 10. npm 任务工具提示
add(
`        item.tooltip = \`\${this.getTaskTooltip(task)}\\nPackage manager: \${task.packageManager ?? 'npm'}\`;`,
`        item.tooltip = \`\${this.getTaskTooltip(task)}\\n包管理器：\${task.packageManager ?? 'npm'}\`;`,
);

// 11. 通用任务工具提示
add(
`    getTaskTooltip(task) {
        const parts = [task.label, \`Source: \${task.source}\`];
        if (task.folderName) {
            parts.push(\`Folder: \${task.folderName}\`);
        }
        if (task.workspacePath) {
            parts.push(\`Workspace: \${task.workspacePath}\`);
        }
        return parts.join('\\n');
    }`,
`    getTaskTooltip(task) {
        const parts = [task.label, \`来源：\${taskdeckSourceLabel(task.source)}\`];
        if (task.folderName) {
            parts.push(\`文件夹：\${task.folderName}\`);
        }
        if (task.workspacePath) {
            parts.push(\`工作区：\${task.workspacePath}\`);
        }
        return parts.join('\\n');
    }`,
);

// 12. 来源显示名 / 反向映射改为辅助函数，保留内部 source 标识符不变
add(
`    getSourceDisplayName(source) {
        const displayNames = {
            'npm': 'npm',
            'gulp': 'Gulp',
            'grunt': 'Grunt',
            'jake': 'Jake',
            'Workspace': 'Workspace',
            'shell': 'Shell',
            'process': 'Process',
            'extension': 'Extension',
            'ant': 'Ant',
            'other': 'Other'
        };
        return displayNames[source] || source.charAt(0).toUpperCase() + source.slice(1);
    }
    getSourceFromDisplayName(displayName) {
        const sourceMap = {
            'npm': 'npm',
            'Gulp': 'gulp',
            'Grunt': 'grunt',
            'Jake': 'jake',
            'Workspace': 'Workspace',
            'Shell': 'shell',
            'Process': 'process',
            'Extension': 'extension',
            'Ant': 'ant',
            'Other': 'other'
        };
        return sourceMap[displayName] || displayName.toLowerCase();
    }`,
`    getSourceDisplayName(source) {
        return taskdeckSourceLabel(source);
    }
    getSourceFromDisplayName(displayName) {
        return taskdeckSourceFromLabel(displayName);
    }`,
);

// 13. 历史记录状态文案
add(
`        const statusLabel = status === 'succeeded' ? 'Succeeded'
            : status === 'failed' ? \`Failed (exit \${entry.exitCode})\`
                : status === 'terminated' ? 'Stopped'
                    : status === 'running' ? 'Running'
                        : status === 'interrupted' ? 'Interrupted'
                            : 'Completed';`,
`        const statusLabel = status === 'succeeded' ? '成功'
            : status === 'failed' ? \`失败（退出码 \${entry.exitCode}）\`
                : status === 'terminated' ? '已停止'
                    : status === 'running' ? '运行中'
                        : status === 'interrupted' ? '已中断'
                            : '已完成';`,
);

// 14. 耗时
add(
`        return minutes > 0 ? \`\${minutes}m \${seconds}s\` : \`\${seconds}s\`;`,
`        return minutes > 0 ? \`\${minutes} 分 \${seconds} 秒\` : \`\${seconds} 秒\`;`,
);

// 15. 分组标签（同时被 element.label 比较，全部一致替换；QuickPick 分节也复用同一字面量）
add(`'Running'`, `'运行中'`);
add(`'Task Sequences'`, `'任务序列'`);
add(`'Favorites'`, `'收藏'`, 3);
add(`'Pinned'`, `'已固定'`, 3);
add(`'Recent'`, `'最近'`, 3);
add(`'npm scripts'`, `'npm 脚本'`, 3);
add(`'Ant targets'`, `'Ant 目标'`, 3);
add(`'All Tasks'`, `'所有任务'`);
add(`'Global'`, `'全局'`);

// 16. 状态栏：固定任务提示 / 运行中提示 / 完成后提示
add(
`            item.tooltip = \`Run: \${task.label}\\nSource: \${task.source}\${task.folderName ? \`\\nFolder: \${task.folderName}\` : ''}\\nRight-click to unpin\`;`,
`            item.tooltip = \`运行：\${task.label}\\n来源：\${taskdeckSourceLabel(task.source)}\${task.folderName ? \`\\n文件夹：\${task.folderName}\` : ''}\\n右键单击取消固定\`;`,
);
add(
`                : \`$(terminal) \${runningTasks.length} tasks running\`;`,
`                : \`$(terminal) \${runningTasks.length} 个任务正在运行\`;`,
);
add(
`            statusBarItem.tooltip = \`Running:\\n\${runningTasks.map(task => task.task.label).join('\\n')}\`;`,
`            statusBarItem.tooltip = \`正在运行：\\n\${runningTasks.map(task => task.task.label).join('\\n')}\`;`,
);
add(
`            statusBarItem.tooltip = \`\${completedEntry.status ?? 'completed'}\${completedEntry.exitCode === undefined ? '' : \` (exit code \${completedEntry.exitCode})\`}\`;`,
`            statusBarItem.tooltip = \`\${taskdeckStatusText(completedEntry.status ?? 'completed')}\${completedEntry.exitCode === undefined ? '' : \`（退出码 \${completedEntry.exitCode}）\`}\`;`,
);

// 17. 终端选择 QuickPick
add(
`                description: \`Terminal \${index + 1}\`,
                terminal
            })), { placeHolder: \`Select a terminal for \${runningTask.task.label}\` });`,
`                description: \`终端 \${index + 1}\`,
                terminal
            })), { placeHolder: \`为 \${runningTask.task.label} 选择终端\` });`,
);

// 18. 筛选状态显示
add(
`        treeView.description = filterText ? \`Filter: \${filterText}\` : undefined;`,
`        treeView.description = filterText ? \`筛选：\${filterText}\` : undefined;`,
);

// 19. 各命令的消息文案
add(`'Select one or more tasks to run.'`, `'请选择一个或多个要运行的任务。'`);
add(
`            vscode.window.showErrorMessage(\`Failed to run \${failedTasks.length} task(s): \${failedTasks.join(', ')}\`);`,
`            vscode.window.showErrorMessage(\`运行 \${failedTasks.length} 个任务失败：\${failedTasks.join('、')}\`);`,
);
add(`'No task sequences have been created.'`, `'尚未创建任务序列。'`);
add(
`            const selected = await vscode.window.showQuickPick(sequences.map(item => ({ label: item.name, description: \`\${item.taskIds.length} tasks\`, item })), { placeHolder: 'Select a task sequence to run' });`,
`            const selected = await vscode.window.showQuickPick(sequences.map(item => ({ label: item.name, description: \`\${item.taskIds.length} 个任务\`, item })), { placeHolder: '选择要运行的任务序列' });`,
);
add(
`            vscode.window.showErrorMessage(\`Cannot run "\${sequence.name}": \${missingTaskIds.length} task(s) are no longer available.\`);`,
`            vscode.window.showErrorMessage(\`无法运行“\${sequence.name}”：\${missingTaskIds.length} 个任务已不可用。\`);`,
);
add(
`                    throw new Error(\`Task "\${task.label}" ended with exit code \${exitCode ?? 'unknown'}.\`);`,
`                    throw new Error(\`任务“\${task.label}”已结束，退出码：\${exitCode ?? '未知'}。\`);`,
);
add(
`            vscode.window.showErrorMessage(\`Task sequence "\${sequence.name}" stopped: \${error}\`);`,
`            vscode.window.showErrorMessage(\`任务序列“\${sequence.name}”已停止：\${error}\`);`,
);
add(`'Select one or more running tasks to stop.'`, `'请选择一个或多个正在运行的任务以停止。'`);
add(`'At least two tasks are required to create a sequence.'`, `'创建任务序列至少需要两个任务。'`);
add(
`                description: [task.source, task.folderName].filter(Boolean).join(' - '),`,
`                description: [taskdeckSourceLabel(task.source), task.folderName].filter(Boolean).join(' - '),`,
);
add(`'$(check) Finish sequence'`, `'$(check) 完成序列'`);
add(
`                placeHolder: taskIds.length === 0
                    ? 'Choose the first task in the sequence'
                    : \`Choose task \${taskIds.length + 1} or finish the sequence\``,
`                placeHolder: taskIds.length === 0
                    ? '选择序列中的第一个任务'
                    : \`选择第 \${taskIds.length + 1} 个任务，或完成序列\``,
);
add(`'A task sequence must contain at least two tasks.'`, `'任务序列必须至少包含两个任务。'`);
add(
`        const enteredName = await vscode.window.showInputBox({
            prompt: 'Name this task sequence',
            placeHolder: 'Build and package'
        });`,
`        const enteredName = await vscode.window.showInputBox({
            prompt: '为此任务序列命名',
            placeHolder: '构建并打包'
        });`,
);
add(`'Enter a name for the task sequence.'`, `'请输入任务序列的名称。'`);
add(
`            vscode.window.showErrorMessage(\`Failed to save task sequence: \${error}\`);`,
`            vscode.window.showErrorMessage(\`保存任务序列失败：\${error}\`);`,
);
add(`'No task sequence selected.'`, `'未选择任务序列。'`);
add(
`        const confirmation = await vscode.window.showWarningMessage(\`Delete task sequence "\${sequence.name}"?\`, { modal: true }, 'Delete');`,
`        const confirmation = await vscode.window.showWarningMessage(\`删除任务序列“\${sequence.name}”？\`, { modal: true }, 'Delete');`,
);
// 删除确认按钮与比较必须一起改（放在提示文案替换之后，确保 count=2 同时命中两处）
add(`'Delete'`, `'删除'`, 2);
add(
`                vscode.window.showErrorMessage(\`Failed to delete task sequence: \${error}\`);`,
`                vscode.window.showErrorMessage(\`删除任务序列失败：\${error}\`);`,
);
add(`'No task selected'`, `'未选择任务'`, 2);
add(
`            vscode.window.showErrorMessage(\`Failed to run task: \${error}\`);`,
`            vscode.window.showErrorMessage(\`运行任务失败：\${error}\`);`,
);
add(
`            prompt: 'Enter filter text (searches task name, source, package, and workspace)',
            placeHolder: 'Filter tasks...',`,
`            prompt: '输入筛选文本（搜索任务名称、来源、包和工作区）',
            placeHolder: '筛选任务...',`,
);
add(`'No task definition file is available for this task.'`, `'此任务没有可用的任务定义文件。'`);
add(
`            vscode.window.showErrorMessage(\`Failed to open task definition: \${error}\`);`,
`            vscode.window.showErrorMessage(\`打开任务定义失败：\${error}\`);`,
);
add(`'No running task selected.'`, `'未选择正在运行的任务。'`, 2);
add(
`            vscode.window.showErrorMessage(\`Failed to restart task: \${error}\`);`,
`            vscode.window.showErrorMessage(\`重启任务失败：\${error}\`);`,
);
add(`'Task not found'`, `'未找到任务'`);
add(`'No tasks match the current filter'`, `'没有任务符合当前筛选条件'`);
add(`'No tasks found'`, `'没有找到任务'`);

// 20. 主 QuickPick 描述/分节/占位
add(`                const descriptionParts = [task.source];`, `                const descriptionParts = [taskdeckSourceLabel(task.source)];`, 5);
add(
`                const descriptionParts = [\`\${task.packageManager ?? 'npm'} script\`];`,
`                const descriptionParts = [\`\${task.packageManager ?? 'npm'} 脚本\`];`,
);
add(
`                    detail: task.workspacePath ? \`Workspace: \${task.workspacePath}\` : undefined,`,
`                    detail: task.workspacePath ? \`工作区：\${task.workspacePath}\` : undefined,`,
2);
add(`            placeHolder: 'Select a task to run'`, `            placeHolder: '选择要运行的任务'`);

// 21. 任务加载/运行事件消息
add(
`            vscode.window.showErrorMessage(\`Failed to load tasks: \${error}\`);`,
`            vscode.window.showErrorMessage(\`加载任务列表失败：\${error}\`);`,
);
add(
`            vscode.window.showErrorMessage(\`Failed to record task start: \${error}\`);`,
`            vscode.window.showErrorMessage(\`记录任务开始失败：\${error}\`);`,
);
add(
`            vscode.window.showErrorMessage(\`Failed to update task history: \${error}\`);`,
`            vscode.window.showErrorMessage(\`更新任务历史失败：\${error}\`);`,
);

const manifestTexts = {
    'A control center to manage and launch VS Code tasks.': '管理和启动 VS Code 任务的控制中心。',
    Tasks: '任务',
    'TaskDeck: Refresh Tasks': 'TaskDeck: 刷新任务',
    'TaskDeck: Run Task': 'TaskDeck: 运行任务',
    'TaskDeck: Toggle Favorite': 'TaskDeck: 切换收藏',
    'TaskDeck: Set Filter': 'TaskDeck: 设置筛选',
    'TaskDeck: Run Task…': 'TaskDeck: 运行任务…',
    'TaskDeck: Send to Taskbar': 'TaskDeck: 固定到状态栏',
    'TaskDeck: Move Favorite Up': 'TaskDeck: 收藏项上移',
    'TaskDeck: Move Favorite Down': 'TaskDeck: 收藏项下移',
    'TaskDeck: View as Tree': 'TaskDeck: 以树状视图查看',
    'TaskDeck: View as List': 'TaskDeck: 以列表视图查看',
    'TaskDeck: Create Task Sequence': 'TaskDeck: 创建任务序列',
    'TaskDeck: Run Task Sequence': 'TaskDeck: 运行任务序列',
    'TaskDeck: Delete Task Sequence': 'TaskDeck: 删除任务序列',
    'TaskDeck: Clear Filter': 'TaskDeck: 清除筛选',
    'TaskDeck: Stop Running Task': 'TaskDeck: 停止正在运行的任务',
    'TaskDeck: Run Selected Tasks': 'TaskDeck: 运行选中的任务',
    'TaskDeck: Stop Selected Tasks': 'TaskDeck: 停止选中的任务',
    'TaskDeck: Restart Running Task': 'TaskDeck: 重启正在运行的任务',
    'TaskDeck: Focus Task Terminal': 'TaskDeck: 聚焦任务终端',
    'TaskDeck: Open Task Definition': 'TaskDeck: 打开任务定义',
    'List of task source types to hide from the task list (e.g. "extension", "shell", "Workspace"). Use this to hide tasks automatically created by other extensions.':
        '要从任务列表中隐藏的任务来源类型列表（例如 "extension"、"shell"、"Workspace"）。用于隐藏其他扩展自动创建的任务。',
};

const pack = {
    id: 'emanuelebartolesi.taskdeck',
    displayName: 'TaskDeck',
    testedVersion: '0.17.0',
    notes: 'TaskDeck 无 l10n/package.nls，且用分组标签字面量做逻辑分支；规则含辅助函数注入与逻辑耦合项同步替换。详见 docs/taskdesk.md。',
    manifestTexts,
    files: {
        'out/extension.js': { edits },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'emanuelebartolesi.taskdeck.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath, '编辑规则数:', edits.length);
