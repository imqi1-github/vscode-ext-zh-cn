'use strict';
// Claude Code for VS Code 扩展宿主侧（extension.js）运行期文案。
// 每条规则：[find, replace]。生成器会实测每条 find 在 extension.js 中的命中次数并写入 count。
//
// 原则：
//   - 按钮文字若同时用于 === 比较（如 "Open")==="Open"），显示处与比较处必须一起替换，
//     因此对这些字面量按“整段字面量”替换，命中数由生成器实测；
//   - 不翻译：命令 ID、设置 key、日志（console/output）、提示词、发往 Claude 的文本、品牌名。
//   - find 中的 \u2019 等是源码里的转义序列原样（不是中文引号），替换文本可直接用中文字符。

module.exports = {
    id: 'anthropic.claude-code',
    displayName: 'Claude Code for VS Code',
    testedVersion: '2.1.358',
    notes: '只汉化扩展宿主侧 extension.js 的运行期文案（通知、对话框、QuickPick、输入框提示）。package.json 与 webview/index.js 已由“[非官方] Claude Code for VS Code 简体中文汉化包”覆盖，本规则包不碰这两个文件，两者可同时使用。',

    edits: {
        'extension.js': [
            // ---- 通知 ----
            ['"Only https links open from Claude Code here."', '"Claude Code 在这里只能打开 https 链接。"'],
            ['`Open ${new URL(e).host} in your browser? Claude may have chosen this address.`', '`在浏览器中打开 ${new URL(e).host}？该地址可能是 Claude 选择的。`'],
            ['"Reload the window to change the look of Claude Code. This interrupts Claude, stops background tasks, and clears unsent messages."', '"需要重新加载窗口才能更改 Claude Code 的外观。这会中断 Claude、停止后台任务并清除未发送的消息。"'],
            ['`Couldn\\u2019t turn on the new look. ${e}`', '`无法开启新外观。${e}`'],
            ['"Only one session can run here at a time, and another is using this project. Ending it stops any work it is doing."', '"这里同一时间只能运行一个会话，而另一个会话正在使用此项目。结束它会停止其正在进行的工作。"'],
            ['"Couldn\\u2019t open the changes. Try again."', '"无法打开更改。请重试。"'],
            ['"No changes to show for this session."', '"此会话没有可显示的更改。"'],
            ['"This tab is out of date. Close it and review the changes again."', '"此标签页已过期。请关闭它并重新查看更改。"'],
            ['"Allow voice requests while this computer is locked?"', '"允许在这台电脑锁定时接受语音请求？"'],
            ['"Start a new Claude Code session to use your Python environment."', '"请新建一个 Claude Code 会话以使用你的 Python 环境。"'],
            ["'Keep working from anywhere: check progress or reply to this session from the mobile app, desktop app, or claude.ai. To keep sessions in this IDE only, turn off \"Enable Remote Control for all sessions\" in Claude settings.'",
             "'随时随地继续工作：在移动应用、桌面应用或 claude.ai 中查看进度或回复此会话。若只想让会话留在此 IDE 中，请在 Claude 设置中关闭“为所有会话启用远程控制”。'"],
            ['`Couldn\\u2019t sign out: ${e instanceof Error?e.message:String(e)}`', '`无法退出登录：${e instanceof Error?e.message:String(e)}`'],
            ['"Claude in Chrome: Install the browser extension to control Chrome from Claude Code"', '"Claude in Chrome：安装浏览器扩展，即可通过 Claude Code 控制 Chrome"'],
            ['"This session tab is still connecting \\u2014 try again in a moment."', '"此会话标签页仍在连接中，请稍后重试。"'],
            ['`This version of ${be.env.appName} can\\u2019t show Claude in the Secondary Side Bar, so it opens in the Activity Bar.`', '`此版本的 ${be.env.appName} 无法在辅助侧边栏中显示 Claude，因此改为在活动栏中打开。`'],
            ['`Failed to run Claude Code: ${l}`', '`运行 Claude Code 失败：${l}`'],
            // 3 处变量名不同（l / o / u），各自成条；console.error / output 的日志不翻译
            ['`Failed to start MCP server: ${l}`', '`MCP 服务器启动失败：${l}`'],
            ['`Failed to start MCP server: ${o}`', '`MCP 服务器启动失败：${o}`'],
            ['`Failed to start MCP server: ${u}`', '`MCP 服务器启动失败：${u}`'],
            ['`Failed to activate Claude Code extension: ${c}`', '`激活 Claude Code 扩展失败：${c}`'],
            ['"Finish or close the open merge editor first. Choose Don\'t Save to keep the conflict markers that Claude needs."', '"请先完成或关闭已打开的合并编辑器。若要保留 Claude 需要的冲突标记，请选择“不保存”。"'],
            ['`${o===1?"1 file was":`${o} files were`} not added to the message box. Some paths can\\u2019t be @-mentioned, such as one with #, a double quote, or an invisible character in it.`',
             '`${o===1?"有 1 个文件":`有 ${o} 个文件`}未添加到输入框。某些路径不能被 @-提及，例如包含 #、双引号或不可见字符的路径。`'],
            ['`${u===1?"1 selected path was":`${u} selected paths were`} not added to the message box. Some paths can\\u2019t be @-mentioned, such as one with # or a double quote in it. Describe the file or folder in your message instead.`',
             '`${u===1?"有 1 个选中路径":`有 ${u} 个选中路径`}未添加到输入框。某些路径不能被 @-提及，例如包含 # 或双引号的路径。请在消息中直接描述该文件或文件夹。`'],
            ['"No active Claude Code session tab to mark as unread."', '"没有可标记为未读的活动 Claude Code 会话标签页。"'],
            ['"No active Claude Code session tab to rename."', '"没有可重命名的活动 Claude Code 会话标签页。"'],
            ['"No active Claude Code session tab to add to a group."', '"没有可添加到分组的活动 Claude Code 会话标签页。"'],
            ['"Invalid plugin installation URL. The plugin parameter is required."', '"无效的插件安装 URL。必须提供 plugin 参数。"'],
            ['"No open Claude Code session to review. Open one first."', '"没有可查看的已打开 Claude Code 会话。请先打开一个。"'],
            ['"No open Claude Code session. Open one first."', '"没有已打开的 Claude Code 会话。请先打开一个。"'],
            ['"No open Claude Code session to focus."', '"没有可聚焦的已打开 Claude Code 会话。"'],
            ['"The command to accept is no longer available. Try again to see it."', '"要接受的命令已不可用。请重试以查看它。"'],

            // ---- 按钮（含配对的比较）----
            ['"Open"', '"打开"', 2],
            ['"Reload window"', '"重新加载窗口"'],
            ['"Open settings.json"', '"打开 settings.json"'],
            ['"End the other session"', '"结束另一个会话"', 2],
            ['"Allow"', '"允许"', 2],
            ['"Install Extension"', '"安装扩展"', 2],
            ["\"Don't Show Again\"", "\"不再显示\"", 2],

            // ---- QuickPick / 输入框 ----
            ['{label:"Execute",description:"Run the code in the notebook"}', '{label:"执行",description:"在笔记本中运行这段代码"}'],
            ['{label:"Cancel",description:"Do not execute the code"}', '{label:"取消",description:"不运行这段代码"}'],
            ['?.label==="Execute"', '?.label==="执行"'],
            ['{title:"Claude Code Execution",placeHolder:"Choose whether to execute the code"', '{title:"Claude Code 执行",placeHolder:"选择是否运行这段代码"'],
            ['["End call",r,"Show session"]', '["结束通话",r,"显示会话"]'],
            ['["Stop Claude Code","Show session"]', '["停止 Claude Code","显示会话"]'],
            ['["Show session"],{title:"Voice call with Claude"}', '["显示会话"],{title:"与 Claude 语音通话"}'],
            ['o==="End call"', 'o==="结束通话"'],
            ['o==="Stop Claude Code"', 'o==="停止 Claude Code"'],
            ['{placeHolder:"Add this session tab to a group"}', '{placeHolder:"将此会话标签页添加到分组"}'],
            ['{label:"New group\\u2026",group:{create:!0}}],{placeHolder:"Move to group"}', '{label:"新建分组…",group:{create:!0}}],{placeHolder:"移动到分组"}'],
            ['{prompt:"Rename session tab",', '{prompt:"重命名会话标签页",'],
            [':"Enter a session name"}', ':"请输入会话名称"}'],
            ['{prompt:"New group name",value:"New group"}', '{prompt:"新建分组名称",value:"新建分组"}', 2],
            ['||"New group";return{groups:', '||"新建分组";return{groups:'],
        ],
    },
};
