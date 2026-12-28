'use strict';

// GitHub Actions 运行期文案（dist/extension-node.js 与 dist/extension-web.js，压缩但结构一致）。
// 视图树标题/空状态、输入框提示、通知与按钮（github-actions.* 命令 ID 不改）。
// 注意：两个 bundle 字符串一致；"Secrets"/"Variables" 仅作为树节点标题出现（各 2 处）。

const shared = [
    // 登录与刷新
    ['"Sign in to GitHub to access your repositories and GitHub Actions workflows."', '"登录到 GitHub 以访问你的仓库和 GitHub Actions 工作流。"'],
    ['"Unable to refresh, could not reach GitHub API"', '"无法刷新，无法连接 GitHub API"', 3],
    // 视图树节点与空状态
    ['"Repository Secrets"', '"仓库机密"'],
    ['"Repository Variables"', '"仓库变量"'],
    ['"Secrets"', '"机密"', 2],
    ['"Variables"', '"变量"', 2],
    ['"No repository secrets defined"', '"未定义仓库机密"'],
    ['"No repository variables defined"', '"未定义仓库变量"'],
    ['"No environment secrets defined"', '"未定义环境机密"'],
    ['"No environment variables defined"', '"未定义环境变量"'],
    ['"No organization secrets shared with this repository"', '"没有与此仓库共享的组织机密"'],
    ['"No organization variables shared with this repository"', '"没有与此仓库共享的组织变量"'],
    // QuickPick / InputBox
    ['placeHolder:"Which event to trigger?"', 'placeHolder:"要触发哪个事件？"'],
    ['prompt:"Enter `event_type` to dispatch to the repository"', 'prompt:"输入要发送到仓库的 `event_type`"'],
    ['prompt:"Enter ref to trigger workflow on"', 'prompt:"输入要触发工作流的分支或 ref"'],
    ['prompt:"Enter name for new secret"', 'prompt:"输入新机密的名称"'],
    ['prompt:"Enter the new secret value"', 'prompt:"输入新的机密值"', 2],
    ['prompt:"Enter the new variable name"', 'prompt:"输入新的变量名称"'],
    ['prompt:"Enter the new variable value"', 'prompt:"输入新的变量值"', 2],
    ['placeHolder:"Variable name"', 'placeHolder:"变量名称"'],
    // 调试作业
    ['"A job URL is required"', '"必须提供作业 URL"'],
    ['"GitHub authentication is required to connect to the Actions job debugger. Please sign in and try again."', '"连接 Actions 作业调试器需要 GitHub 身份验证。请登录后重试。"'],
    ['"Debugger is not available for this job. Make sure the job is running with debugging enabled."', '"此作业无法使用调试器。请确保作业已启用调试运行。"'],
    ['"Permission denied. You may need to re-authenticate or check your access to this repository."', '"权限被拒绝。你可能需要重新验证身份或检查对此仓库的访问权限。"'],
    ['"Failed to start the debug session. Check the GitHub Actions output for details."', '"启动调试会话失败。详情请查看 GitHub Actions 输出。"'],
    ['title:"Connect to Actions Job Debugger"', 'title:"连接到 Actions 作业调试器"'],
    ['prompt:"Paste the URL of the Actions job to debug"', 'prompt:"粘贴要调试的 Actions 作业 URL"'],
];
// 两个 bundle 里还有一些模板/带变量的消息，用独立规则补充（按文件不同变量名）。
const nodeExtra = [
    ['showErrorMessage(`Input ${e} is required`)', 'showErrorMessage(`输入 ${e} 为必填项`)'],
    ['`Could not create workflow dispatch: ${e?.message}`', '`无法创建工作流触发事件：${e?.message}`'],
    ['`Could not rerun workflow: \'${e.message}\'`', '`无法重新运行工作流：\'${e.message}\'`'],
    ['`Could not cancel workflow: \'${e.message}\'`', '`无法取消工作流：\'${e.message}\'`'],
    ['`Are you sure you want to delete ${r.name}?`', '`确定要删除 ${r.name} 吗？`', 2],
    ['"Deleting this secret cannot be undone and may impact workflows in this repository"', '"删除此机密后无法撤销，并可能影响此仓库中的工作流"'],
    ['"Deleting this variable cannot be undone and may impact workflows in this repository"', '"删除此变量后无法撤销，并可能影响此仓库中的工作流"'],
    ['`Copied ${t.name}`', '`已复制 ${t.name}`', 2],
    ['`Copied ${t.value}`', '`已复制 ${t.value}`'],
    ['`Workflow ${t.path} not found in current workspace`', '`当前工作区中未找到工作流 ${t.path}`'],
    ['"GitHub Actions job debugging is only available in desktop VS Code."', '"GitHub Actions 作业调试仅在桌面版 VS Code 中可用。"'],
];
const webExtra = [
    ['showErrorMessage(`Input ${e} is required`)', 'showErrorMessage(`输入 ${e} 为必填项`)'],
    ['`Could not create workflow dispatch: ${e?.message}`', '`无法创建工作流触发事件：${e?.message}`'],
    ['`Could not rerun workflow: \'${e.message}\'`', '`无法重新运行工作流：\'${e.message}\'`'],
    ['`Could not cancel workflow: \'${e.message}\'`', '`无法取消工作流：\'${e.message}\'`'],
    ['`Are you sure you want to delete ${r.name}?`', '`确定要删除 ${r.name} 吗？`', 2],
    ['"Deleting this secret cannot be undone and may impact workflows in this repository"', '"删除此机密后无法撤销，并可能影响此仓库中的工作流"'],
    ['"Deleting this variable cannot be undone and may impact workflows in this repository"', '"删除此变量后无法撤销，并可能影响此仓库中的工作流"'],
    ['`Copied ${t.name}`', '`已复制 ${t.name}`', 2],
    ['`Copied ${t.value}`', '`已复制 ${t.value}`'],
    ['`Workflow ${t.path} not found in current workspace`', '`当前工作区中未找到工作流 ${t.path}`'],
    ['"GitHub Actions job debugging is only available in desktop VS Code."', '"GitHub Actions 作业调试仅在桌面版 VS Code 中可用。"'],
];

module.exports = {
    id: 'github.vscode-github-actions',
    displayName: 'GitHub Actions',
    testedVersion: '0.32.3',
    notes: 'GitHub Actions 无 l10n / package.nls；清单显示字段用 manifestTexts，dist/extension-node.js 与 dist/extension-web.js 的视图树节点/空状态/登录与刷新通知/QuickPick 与 InputBox 提示/调试作业提示用精确片段替换。',
    edits: {
        'dist/extension-node.js': [...shared, ...nodeExtra],
        'dist/extension-web.js': [...shared, ...webExtra],
    },
};
