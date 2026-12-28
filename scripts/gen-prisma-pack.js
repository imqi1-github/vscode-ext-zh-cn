'use strict';
// 生成 prisma.prisma 规则包（31.13.0）。
// Prisma 扩展无 l10n / package.nls，界面文案硬编码在 package.json 与 dist/extension.js。
// 只覆盖扩展本身的清单与运行期提示；内嵌 Prisma 语言服务器的 LSP 诊断不在本规则包范围。

const fs = require('fs');
const path = require('path');
const manifestZh = require('./packs/prisma/manifest-zh');

const edits = [];
const add = (find, replace, count = 1) => edits.push({ find, replace, count });

// ---- 扩展生命周期 / 语言服务器 ----
add(
    '`The ${this.name} server crashed ${this.maxRestartCount+1} times in the last 3 minutes. The server will not be restarted.`',
    '`${this.name} 服务器在最近 3 分钟内崩溃了 ${this.maxRestartCount+1} 次。服务器将不会重新启动。`',
    1,
);
add('`Couldn\'t start client ${this._name}`', '`无法启动客户端 ${this._name}`', 1);
add('{title:"Retry",id:"retry"}', '{title:"重试",id:"retry"}', 1);
add('"Server initialization failed."', '"服务器初始化失败。"', 1);
add('"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"', 1);
add('"Go to output"', '"查看输出"', 1);
add('"Prisma language server restarted."', '"Prisma 语言服务器已重启。"', 1);

// ---- 配置文件加载失败 / CLI 安装 ----
add('"Open config"', '"打开配置"', 1);
add('"Show details"', '"显示详情"', 1);
add(
    '`Prisma could not load "${gf.workspace.asRelativePath(e)}". Formatting and other language features are unavailable until the configuration loads.`',
    '`Prisma 无法加载 "${gf.workspace.asRelativePath(e)}"。在配置加载之前，格式化和其它语言功能不可用。`',
    1,
);
add(
    '`Automatic Prisma ORM 8 CLI installation failed in workspace "${e.name}". Install "prisma@latest" manually.`',
    '`在工作区 "${e.name}" 中自动安装 Prisma ORM 8 CLI 失败。请手动安装 "prisma@latest"。`',
    1,
);
add(
    '"Prisma ORM 8 CLI was installed, but the language server could not restart."',
    '"Prisma ORM 8 CLI 已安装，但语言服务器无法重启。"',
    1,
);
add('{title:"Install prisma@latest"}', '{title:"安装 prisma@latest"}', 1);
add(
    '`The Prisma ORM 8 CLI is required for autocomplete, formatting, and error checking in workspace "${r.name}".`',
    '`工作区 "${r.name}" 中的自动补全、格式化和错误检查需要 Prisma ORM 8 CLI。`',
    1,
);
add('{title:"Continue without language features",isCloseAffordance:!0}', '{title:"不使用语言功能继续",isCloseAffordance:!0}', 1);
add(
    '`Choose a package manager to install prisma@latest in "${e.name}"`',
    '`选择用于在 "${e.name}" 中安装 prisma@latest 的包管理器`',
    1,
);
add('"Install Prisma ORM 8 CLI"', '"安装 Prisma ORM 8 CLI"', 1);

// ---- 通用操作结果/错误包装 ----
add('`${e} aborted: ${n.message}`', '`${e} 已中止：${n.message}`', 1);
add('`${e} failed: ${n.message}`', '`${e} 失败：${n.message}`', 1);
add('`${e} failed: An unknown error occurred`', '`${e} 失败：发生未知错误`', 1);
add('"Unexpected error, no database was returned"', '"发生意外错误，未返回数据库"', 1);
add('`Invalid region: ${r}. Available regions: ${n.map(o=>o.id).join(", ")}.`', '`无效区域：${r}。可用区域：${n.map(o=>o.id).join("、")}。`', 1);

// ---- Prisma Postgres / 云功能 ----
add('"Select the workspace"', '"选择工作区"', 1);
add('"Workspace is required"', '"必须选择工作区"', 1);
add('"Workspace not found. Please try again."', '"未找到工作区。请重试。"', 1);
add('"Workspace connected!"', '"工作区已连接！"', 1);
add('"Login to Workspace failed! Please try again."', '"登录工作区失败！请重试。"', 1);
add('"Select the region for the database in this new project"', '"为新项目中的数据库选择区域"', 1);
add('"Region is required"', '"必须选择区域"', 1);
add('"Choose a project"', '"选择项目"', 1);
add('"Create Project"', '"创建项目"', 2);
add('"Delete Project"', '"删除项目"', 1);
add('"No project selected"', '"未选择项目"', 1);
add('"Enter the name of the new project"', '"输入新项目的名称"', 1);
add('"Project name is required"', '"必须填写项目名称"', 1);
add('"Enter the name of the remote database"', '"输入远程数据库的名称"', 1);
add('"Name is required"', '"必须填写名称"', 1);
add('"Enter your Prisma Postgres database URL"', '"输入 Prisma Postgres 数据库 URL"', 1);
add('"A valid URL is required to launch Prisma Studio."', '"启动 Prisma Studio 需要有效的 URL。"', 1);
add('"Enter your `prisma dev` instance name"', '"输入 `prisma dev` 实例名称"', 1);

add('"Project created"', '"项目已创建"', 1);
add('"Project deleted"', '"项目已删除"', 1);
add('"Database created"', '"数据库已创建"', 1);
add('"Database deleted"', '"数据库已删除"', 1);
add('"Creating project with database..."', '"正在创建项目及数据库..."', 1);
add('"Creating remote database..."', '"正在创建远程数据库..."', 1);
add('"Deploying remote database..."', '"正在部署远程数据库..."', 1);
add('"Deleting project..."', '"正在删除项目..."', 1);
add('"Deleting database..."', '"正在删除数据库..."', 1);
add('"Creating connection string..."', '"正在创建连接字符串..."', 4);
add('"Downloading data..."', '"正在下载数据..."', 1);
add('"Resetting database..."', '"正在重置数据库..."', 1);
add('"Starting Prisma Workspace login..."', '"正在启动 Prisma 工作区登录..."', 1);
add('"Waiting for Prisma login to finish..."', '"正在等待 Prisma 登录完成..."', 1);
add('"Login cancelled."', '"登录已取消。"', 2);
add('"Login timed out. Please try again."', '"登录超时。请重试。"', 1);
add('"Session expired. Please sign in to continue."', '"会话已过期。请登录后继续。"', 1);
add('"Error creating project. Please try again."', '"创建项目出错。请重试。"', 1);
add('"Logging in to Prisma workspace..."', '"正在登录 Prisma 工作区..."', 1);
add('"Create Connection String"', '"创建连接字符串"', 2);
add('"Create connection string"', '"创建连接字符串"', 2);
add('"Connection string"', '"连接字符串"', 1);
add('"Connection string created"', '"连接字符串已创建"', 1);
add('"Copy connection string"', '"复制连接字符串"', 1);
add('"Create Local Database"', '"创建本地数据库"', 1);
add('"Delete Local Database"', '"删除本地数据库"', 1);
add('"Deploy Local Database"', '"部署本地数据库"', 1);
add('"Stop Local Database"', '"停止本地数据库"', 1);
add('"Start Local Database"', '"启动本地数据库"', 1);
add('"Get Connection String"', '"获取连接字符串"', 1);
add('"Create Remote Database"', '"创建远程数据库"', 1);
add('"Delete Remote Database"', '"删除远程数据库"', 1);
add('"Deployment cancelled."', '"部署已取消。"', 1);
add('"Deployment was successful!"', '"部署成功！"', 1);
add('"Prisma Dev URL copied to your clipboard!"', '"Prisma Dev URL 已复制到剪贴板！"', 1);
add('"You need to login to Prisma to deploy your local Postgres DB."', '"需要登录 Prisma 才能部署本地 Postgres 数据库。"', 1);
add('"You need to login to Prisma before you can create a remote database."', '"需要先登录 Prisma 才能创建远程数据库。"', 1);
add('"To deploy your Prisma Dev database, you will need to stop the database first. Proceed?"', '"要部署 Prisma Dev 数据库，需要先停止数据库。是否继续？"', 1);
add('"Yes"', '"是"', 2);
add('"Sign in now"', '"立即登录"', 2);
// 删除确认：按钮文本与相等判断必须一起改
add('"Delete"', '"删除"', 4);
add('"Cancel"', '"取消"', 4);

// ---- 连接字符串详情 / 证书提示 ----
add(
    '`No locally stored connection string found for remote database ${r.name}.\n\nDo you want to create a new connection string?`',
    '`未找到远程数据库 ${r.name} 的本地已存连接字符串。\n\n是否要创建新的连接字符串？`',
    1,
);
add(
    '`To open Studio with this database a connection string is required but no locally stored connection string was found.\n\nDo you want to create a new connection string?`',
    '`要使用此数据库打开 Studio 需要连接字符串，但未找到本地已存的连接字符串。\n\n是否要创建新的连接字符串？`',
    1,
);
add(
    '`Connection string:\n${n}\n\nWe store this connection string securely in VS Code Secret Storage on this machine. We recommend you store it in another secure place with your application configuration, too.`',
    '`连接字符串：\n${n}\n\n我们会将此连接字符串安全地存储在本机的 VS Code 机密存储中。我们建议你也在应用程序配置中另存一份到其他安全位置。`',
    1,
);

// ---- Prisma 6/7 工作区提示 ----
add('"Do not ask me again"', '"不再询问"', 4);
add('"Pin this workspace to Prisma 6"', '"将此工作区固定到 Prisma 6"', 2);
add('"Unpin this workspace from Prisma 6"', '"取消将此工作区固定到 Prisma 6"', 2);
add('"Pinned workspace to Prisma 6."', '"已将工作区固定到 Prisma 6。"', 1);
add('"Unpinned workspace from Prisma 6."', '"已取消将工作区固定到 Prisma 6。"', 1);
add(
    '"Your Prisma schema file contains a datasource URL, which is not supported in Prisma 7. If you intend to use Prisma 6, press the button below to pin the current workspace to Prisma 6. If you want to continue using Prisma 7, you can ignore this message."',
    '"你的 Prisma schema 文件包含 datasource URL，这在 Prisma 7 中不受支持。如果你想使用 Prisma 6，请按下方按钮将当前工作区固定到 Prisma 6。如果你想继续使用 Prisma 7，可以忽略此消息。"',
    1,
);
add(
    '"Your Prisma schema file is missing the datasource URL and the current workspace is pinned to Prisma 6. The datasource URL is required in Prisma 6, but no longer expected in Prisma 7. If you intend to use Prisma 7, press the button below to unpin the current workspace from Prisma 6. If you want to continue using Prisma 6, you can ignore this message."',
    '"你的 Prisma schema 文件缺少 datasource URL，且当前工作区已固定到 Prisma 6。Prisma 6 需要 datasource URL，而 Prisma 7 不再需要。如果你想使用 Prisma 7，请按下方按钮取消将当前工作区固定到 Prisma 6。如果你想继续使用 Prisma 6，可以忽略此消息。"',
    1,
);

// ---- 兼容性 / 其他 ----
add(
    '`The VS Code Color Theme \'${e}\' you are using unfortunately does not fully support syntax highlighting. We suggest you switch to \'${r}\' which does fully support it and will give you a better experience.`',
    '`你正在使用的 VS Code 配色主题 \'${e}\' 遗憾的是不完全支持语法高亮。我们建议你切换到完全支持它的 \'${r}\'，以获得更好的体验。`',
    1,
);
add(
    '"You have both versions (Insider and Stable) of the Prisma VS Code extension enabled in your workspace. Please uninstall or disable one of them for a better experience."',
    '"你的工作区同时启用了 Prisma VS Code 扩展的两个版本（Insider 和 Stable）。请卸载或禁用其中一个以获得更好的体验。"',
    1,
);
add('`Prisma Studio is not supported for the "${A}" protocol.`', '`Prisma Studio 不支持 "${A}" 协议。`', 1);
add('"Prisma Generate"', '"Prisma 生成"', 1);
add('"Running Prisma Studio..."', '"正在运行 Prisma Studio..."', 1);
add('"Getting Prisma migrate status..."', '"正在获取 Prisma migrate 状态..."', 1);
add('`Running \\`prisma migrate dev\\` with name ${r.input.name}...`', '`正在以名称 ${r.input.name} 运行 \\`prisma migrate dev\\`...`', 1);
add('`Project ${u.project.name} created successfully.`', '`项目 ${u.project.name} 创建成功。`', 1);
add(
    '`You can now connect to the database via the connection string: ${u.database.connectionString}`',
    '`你现在可以通过连接字符串连接到数据库：${u.database.connectionString}`',
    1,
);
add('"Running prisma generate:"', '"正在运行 prisma generate："', 1);
add("tooltip:'Run \"prisma generate\"'", "tooltip:'运行 \"prisma generate\"'", 1);

const pack = {
    id: 'prisma.prisma',
    displayName: 'Prisma',
    testedVersion: '31.13.0',
    notes: 'Prisma 扩展无 l10n / package.nls；界面文案硬编码在 package.json 与 dist/extension.js。规则包用 manifestTexts 翻译清单显示字段（命令、设置、视图/语言模型工具描述），用精确片段替换翻译运行期通知/输入框/按钮。内嵌 Prisma 语言服务器的 LSP 诊断不在本规则包范围。',
    manifestTexts: manifestZh,
    files: {
        'dist/extension.js': { edits },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'prisma.prisma.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath);
console.log('  manifestTexts:', Object.keys(manifestZh).length, '条；extension.js edits:', edits.length, '条');
