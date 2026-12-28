'use strict';
// 生成 rust-lang.rust-analyzer 规则包（0.3.3162）。
// rust-analyzer 扩展无 l10n / package.nls；界面文案硬编码在 package.json 与 out/main.js。
// manifest-zh.js 覆盖全部清单显示字段；out/main.js 精确替换覆盖扩展自身的运行期提示。
// 注意：server/rust-analyzer.exe 的诊断/补全/悬停文案为 Rust 二进制内建，不在规则包范围。

const fs = require('fs');
const path = require('path');
const manifestZh = require('./packs/rust-analyzer/manifest-zh');

const edits = [];
const add = (find, replace, count = 1) => edits.push({ find, replace, count });

// ---- 扩展初始化 / 服务器生命周期 ----
add('`Changing "${n}" requires a window reload`', '`更改 "${n}" 需要重新加载窗口`', 1);
add('"Reload now"', '"立即重新加载"', 1);
add('`Changing "${i}" requires a server restart`', '`更改 "${i}" 需要重启服务器`', 1);
add('"Restart now"', '"立即重启"', 1);
add('`Cannot activate rust-analyzer extension: ${i.message}`', '`无法激活 rust-analyzer 扩展：${i.message}`', 1);
add('`Cannot start rust-analyzer server: ${s instanceof Error?s.message:s}. `', '`无法启动 rust-analyzer 服务器：${s instanceof Error?s.message:s}。`', 1);
add('"rust-analyzer server is not running"', '"rust-analyzer 服务器未运行"', 1);
add('`command ${u} failed: rust-analyzer server is not running`', '`命令 ${u} 失败：rust-analyzer 服务器未运行`', 1);
add('`rust-analyzer version: ${t.serverVersion} [${t.serverPath}]`', '`rust-analyzer 版本：${t.serverVersion} [${t.serverPath}]`', 1);
add('`Dependency error: ${s}`', '`依赖错误：${s}`', 1);
add('`Dependency error: ${a}`', '`依赖错误：${a}`', 1);
add('"Server is stopped"', '"服务器已停止"', 1);
add('"Open Extension Logs"', '"打开扩展日志"', 2);
add('"Failed to start the rust-analyzer server"', '"启动 rust-analyzer 服务器失败"', 1);
add('"Starting language client"', '"正在启动语言客户端"', 1);
add('"Bootstrap error"', '"引导错误"', 1);
add('"Failed to read the fs info"', '"读取文件系统信息失败"', 1);
add('"Extension version:"', '"扩展版本："', 1);
add('"Using configuration"', '"正在使用配置"', 1);
add('`Launching debug configuration${i}:`', '`正在启动调试配置${i}：`', 1);

// ---- 状态栏 tooltip ----
add('"Reload and rediscover workspaces"', '"重新加载并重新发现工作区"', 1);
add('"Rebuild build scripts and proc-macros"', '"重建构建脚本和过程宏"', 1);
add('"Stop the server"', '"停止服务器"', 1);
add('"Restart the server"', '"重启服务器"', 1);

// ---- 无法提供二进制 ----
add(
    "\"Unfortunately we don't ship binaries for your platform yet. You need to manually clone the rust-analyzer repository and run `cargo xtask install --server` to build the language server from sources. If you feel that your platform should be supported, please create an issue about that [here](https://github.com/rust-lang/rust-analyzer/issues) and we will consider it.\"",
    '"很遗憾，我们尚未为你的平台提供二进制文件。你需要手动克隆 rust-analyzer 仓库并运行 `cargo xtask install --server` 从源码构建语言服务器。如果你认为应该支持你的平台，请[在此](https://github.com/rust-lang/rust-analyzer/issues)创建 issue，我们会予以考虑。"',
    1,
);

// ---- 调试 / 运行相关 ----
add('`Launch configuration \'${i.name}\' already exists!`,"Cancel","Update")==="Cancel"', '`启动配置 \'${i.name}\' 已存在！`,"取消","更新")==="取消"', 1);
add('"You can debug only one test at a time"', '"一次只能调试一个测试"', 2);
add('"Save as a launch.json configuration."', '"保存为 launch.json 配置。"', 1);
add('"Select Runnable"', '"选择可运行项"', 1);
add('"Looking for runnables..."', '"正在查找可运行项..."', 1);
add('"There\'s no debug target!"', '"没有调试目标！"', 1);
add('"rust-analyzer: evaluate predicate requires an active Rust editor"', '"rust-analyzer：evaluate predicate 需要活动的 Rust 编辑器"', 1);
add('"Not Available"', '"不可用"', 1);
add('"<i>double click to focus</i>"', '"<i>双击聚焦</i>"', 1);
add('"Update Now","Update (and Don\'t ask again)"', '"立即更新","更新（且不再询问）"', 1);
add('if(s!=="Update Now"&&s!=="Update (and Don\'t ask again)")return;s==="Update (and Don\'t ask again)"', 'if(s!=="立即更新"&&s!=="更新（且不再询问）")return;s==="更新（且不再询问）"', 1);
add('"Do you want to update tests?"', '"是否更新测试？"', 1);
add('new Error("No compilation artifacts")', 'new Error("没有编译产物")', 1);
add('new Error("Multiple compilation artifacts are not supported.")', 'new Error("不支持多个编译产物。")', 1);
add('"Structured search replace in progress..."', '"正在进行结构化搜索替换..."', 1);
add(
    '`Install [CodeLLDB](command:${ee} "Open CodeLLDB"), [lldb-dap](command:${me} "Open lldb-dap"), [C/C++](command:${U} "Open C/C++") or [Native Debug](command:${oe} "Open Native Debug") for debugging.`',
    '`请安装 [CodeLLDB](command:${ee} "打开 CodeLLDB")、[lldb-dap](command:${me} "打开 lldb-dap")、[C/C++](command:${U} "打开 C/C++") 或 [Native Debug](command:${oe} "打开 Native Debug") 以进行调试。`',
    1,
);

// ---- 新建 Cargo 项目 ----
add('"Select a Rust project kind"', '"选择 Rust 项目类型"', 1);
add('"Select the parent folder for the new Rust project"', '"选择新 Rust 项目的父文件夹"', 1);
add('"Select parent folder"', '"选择父文件夹"', 1);
add('"Failed to read the selected parent folder."', '"读取所选父文件夹失败。"', 1);
add('`Enter the new project name to create inside ${t.fsPath}`', '`输入要在 ${t.fsPath} 中创建的新项目名称`', 1);
add('`Would you like to open ${t}, or add it to the current VS Code workspace?`', '`你想打开 ${t}，还是将其添加到当前 VS Code 工作区？`', 1);
add('"Open",s="Open in New Window",a=[i,s],u="Add to VS Code Workspace"', '"打开",s="在新窗口中打开",a=[i,s],u="添加到 VS Code 工作区"', 1);
add('"The default action can be configured in settings."', '"可在设置中配置默认操作。"', 1);

// ---- 工作区 / 提示 ----
add(
    '`This rust file does not belong to a loaded cargo project. It looks like it might belong to the workspace at ${me.path}, do you want to add it to the linked Projects?`',
    '`此 Rust 文件不属于已加载的 cargo 项目。它似乎属于 ${me.path} 处的工作区，你想将其添加到关联项目吗？`',
    1,
);
add('"Yes","No","Don\'t show this again"', '"是","否","不再显示此提示"', 1);
add('case void 0:break;case"No":break;case"Yes":', 'case void 0:break;case"否":break;case"是":', 1);
add('"Don\'t show this again"', '"不再显示此提示"', 2);
add('"Open rust-toolchain file"', '"打开 rust-toolchain 文件"', 1);
add(
    '"You have both the rust-analyzer (rust-lang.rust-analyzer) and Rust (rust-lang.rust) plugins enabled. These are known to conflict and cause various functions of both plugins to not work correctly. You should disable one of them."',
    '"你同时启用了 rust-analyzer（rust-lang.rust-analyzer）和 Rust（rust-lang.rust）插件。已知它们会冲突并导致两者的部分功能无法正常工作。你应该禁用其中一个。"',
    1,
);
add('"No dependency in empty workspace"', '"空工作区中没有依赖"', 1);
add('"Cargo invocation copied to the clipboard."', '"Cargo 调用命令已复制到剪贴板。"', 1);
add('`Cargo invocation has failed: ${s}`', '`Cargo 调用失败：${s}`', 2);

// ---- 语言客户端通知 ----
add('"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"', 1);
add('"Go to output"', '"查看输出"', 1);
add('"Server initialization failed."', '"服务器初始化失败。"', 1);
add('{title:"Retry",id:"retry"}', '{title:"重试",id:"retry"}', 1);
add('"Stopping server failed"', '"停止服务器失败"', 2);
add('"Client is not running"', '"客户端未运行"', 3);
add(
    '`The ${this.client.name} server crashed ${this.maxRestartCount+1} times in the last 3 minutes. The server will not be restarted. See the output for more information.`',
    '`${this.client.name} 服务器在最近 3 分钟内崩溃了 ${this.maxRestartCount+1} 次。服务器将不会重新启动。请查看输出以了解更多信息。`',
    1,
);

const pack = {
    id: 'rust-lang.rust-analyzer',
    displayName: 'rust-analyzer',
    testedVersion: '0.3.3162',
    notes: 'rust-analyzer 扩展无 l10n / package.nls；界面文案硬编码在 package.json 与 out/main.js。规则包用 manifestTexts 翻译清单显示字段（命令、设置、walkthrough，约 450 条唯一文本），用精确片段替换翻译 out/main.js 运行期提示。server/rust-analyzer.exe 的诊断/悬停/CodeLens 文案为 Rust 二进制内建，不在本规则包范围。',
    manifestTexts: manifestZh,
    files: {
        'out/main.js': { edits },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'rust-lang.rust-analyzer.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath);
console.log('  manifestTexts:', Object.keys(manifestZh).length, '条；out/main.js edits:', edits.length, '条');
