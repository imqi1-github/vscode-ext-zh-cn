'use strict';

// Live Server 运行期文案（浏览器侧也包含，见 node_modules/live-server 与 serve-index）。
// 注意 "I understand, Don\'t show again" / "Don\'t show again" 同时用于显示和比较，
// 全部出现位置一起替换。

module.exports = {
    id: 'ritwickdey.liveserver',
    displayName: 'Live Server',
    testedVersion: '5.7.10',
    notes: 'Live Server 无 l10n / package.nls；清单显示字段用 manifestTexts，运行期通知/状态栏/快速选择/按钮文案用精确片段替换（"Don\'t show again" 按钮文本与比较同步替换）。浏览器侧页面（目录列表页、注入的 live-reload 脚本、404 页）来自扩展自带的 node_modules/live-server 与 serve-index/finalhandler，也一并翻译。',
    edits: {
        'out/src/appModel.js': [
            ['`Open a folder or workspace... (File -> Open Folder)`', '`请打开一个文件夹或工作区……（文件 -> 打开文件夹）`'],
            ["`You've not added any folder in the workspace`", '`你尚未向工作区添加任何文件夹`'],
            [
                "'Invalid Path in liveServer.settings.root settings. live Server will serve from workspace root'",
                "'liveServer.settings.root 设置中的路径无效。Live Server 将从工作区根目录提供服务'",
            ],
            ["'Starting...'", "'正在启动……'"],
            ["'Disposing...'", "'正在停止……'"],
            ['`Server is Started at port : ${this.runningPort}`', '`服务器已启动，端口：${this.runningPort}`'],
            [
                '`The default port : ${Config_1.Config.getPort - 1} is currently taken, changing port to : ${Config_1.Config.getPort}.`',
                '`默认端口 ${Config_1.Config.getPort - 1} 已被占用，正在切换到端口 ${Config_1.Config.getPort}。`',
            ],
            [
                "`Something went wrong! Please check into Developer Console or report on GitHub.`",
                '`出错了！请查看开发者控制台或在 GitHub 上报告问题。`',
            ],
            ['`Server is not already running`', '`服务器尚未运行`'],
            ["'Server is now offline.'", "'服务器已下线。'"],
            [
                "`Success! '${workspaceName}' workspace is now root of Live Server`",
                "`成功！'${workspaceName}' 工作区现在是 Live Server 的根目录`",
            ],
            ['`Server is already running from different workspace.`', '`服务器已在另一个工作区中运行。`'],
            ["'Live Reload is not possible without a head or body tag.'", "'缺少 head 或 body 标签，无法实时重载。'"],
            ["'I understand, Don\\'t show again'", "'我明白了，不再显示'"],
            ["'Don\\'t show again'", "'不再显示'"],
            [
                '`Server is started at ${host}:${this.runningPort} but failed to open browser. Try to change the CustomBrowser settings.`',
                '`服务器已在 ${host}:${this.runningPort} 启动，但打开浏览器失败。请尝试更改 CustomBrowser 设置。`',
            ],
        ],
        'out/src/StatusbarUi.js': [
            ["'Working on it...'", "'处理中……'"],
            ["'In case if it takes long time, try to close all browser window.'", "'如果耗时较长，请尝试关闭所有浏览器窗口。'"],
            ["'$(broadcast) Go Live'", "'$(broadcast) 启动 Live'"],
            ["'Click to run live server'", "'点击运行 Live Server'"],
            ["'Click to close server'", "'点击关闭服务器'"],
            ['`$(circle-slash) Port : ${port}`', '`$(circle-slash) 端口：${port}`'],
        ],
        'out/src/workspaceResolver.js': [
            ["'choose workspace for Live Server'", "'为 Live Server 选择工作区'"],
        ],
        'out/src/announcement/index.js': [
            ["const showDetails = 'Show Details';", "const showDetails = '查看详情';"],
        ],
        // ---- 浏览器侧：注入脚本、目录列表页、404 页 ----
        'node_modules/live-server/injected.html': [
            ['<!-- Code injected by live-server -->', '<!-- 由 live-server 注入的代码 -->'],
            ["console.log('Live reload enabled.');", "console.log('实时重载已启用。');"],
            [
                "console.error('Upgrade your browser. This Browser is NOT supported WebSocket for Live-Reloading.');",
                "console.error('请升级浏览器：当前浏览器不支持用于实时重载的 WebSocket。');",
            ],
        ],
        'node_modules/live-server/index.js': [
            ["res.end('Redirecting to ' + escape(pathname) + '/')", "res.end('正在重定向到 ' + escape(pathname) + '/')"],
            ['realm: "Please authorize"', 'realm: "请授权"'],
        ],
        'node_modules/serve-index/public/directory.html': [
            ['<title>listing directory {directory}</title>', '<title>目录列表 {directory}</title>'],
            ['placeholder="Search"', 'placeholder="搜索"'],
        ],
        'node_modules/serve-index/index.js': [
            ["'<span class=\"name\">Name</span>'", "'<span class=\"name\">名称</span>'"],
            ["'<span class=\"size\">Size</span>'", "'<span class=\"size\">大小</span>'"],
            ["'<span class=\"date\">Modified</span>'", "'<span class=\"date\">修改时间</span>'"],
        ],
        'node_modules/finalhandler/index.js': [
            ['msg = \'Cannot \' + req.method + \' \' + encodeUrl(getResourceName(req))', 'msg = \'无法响应 \' + req.method + \' \' + encodeUrl(getResourceName(req))'],
            ["'<title>Error</title>\\n' +", "'<title>错误</title>\\n' +"],
        ],
    },
};
