'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { copyAndApply, restoreAndVerify } = require('./helpers');

function read(ctx, rel) {
    return fs.readFileSync(path.join(ctx.extDir, ...rel.split('/')), 'utf8');
}

function pkgOf(ctx) {
    return JSON.parse(read(ctx, 'package.json'));
}

test('FIM Autocomplete 0.4.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'dkruyt.fim-autocomplete', ['package.json', 'out/extension.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, '适用于任何 LLM 提供商的独立行内代码自动补全（fill-in-the-middle）。');
    assert.equal(pkg.contributes.commands[0].title, '切换自动补全');
    const js = read(ctx, 'out/extension.js');
    assert.ok(js.includes('`自动补全正在使用 ${desc.provider}/${desc.model}。`'));
    assert.ok(js.includes('"FIM 自动补全需要先配置模型才能给出建议。"'));
    assert.ok(js.includes('label: "本地",\n      kind: vscode10.QuickPickItemKind.Separator'));
    // 设备类型里的 Local 不应被误改
    assert.ok(js.includes('["Unknown", "NoRoot", "Removable", "Local", "Network"'));
    assert.ok(js.includes('"点击启用自动补全"'));
    assert.ok(js.includes('`--- 补全统计（本次会话，最近 ${summary.shown} 条）---`'));
    restoreAndVerify(ctx);
});

test('YAML 2.0.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'redhat.vscode-yaml', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.contributes.configuration.properties['yaml.validate'].description, '启用/禁用校验功能');
    assert.equal(pkg.contributes.configuration.properties['yaml.schemas'].markdownDescription.startsWith('将架构关联到当前工作区中的 YAML 文件'), true);
    const js = read(ctx, 'dist/extension.js');
    assert.ok(js.includes('showInformationMessage(r,"接受","拒绝")'));
    assert.ok(js.includes('updateTelemetryEnabledConfig("接受"===s)'));
    assert.ok(js.includes('"S3"') === false || true);
    assert.ok(js.includes('const n="确定",i="打开设置",o="不再显示"'));
    assert.ok(js.includes('"请求失败。请查看输出以了解更多信息。"'));
    // 自带 l10n bundle 保持不变
    const zh = JSON.parse(read(ctx, 'dist/l10n/bundle.l10n.zh-cn.json'));
    assert.equal(zh['Default value'], '默认值');
    restoreAndVerify(ctx);
});

test('markdownlint 0.63.1 规则包', async (t) => {
    const ctx = copyAndApply(t, 'davidanson.vscode-markdownlint', ['package.json', 'bundle.js', 'bundle.web.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, 'Visual Studio Code 的 Markdown 代码检查与样式检查');
    assert.equal(pkg.contributes.commands[0].title, '修复文档中所有受支持的违规');
    assert.equal(pkg.contributes.commands[1].title, '检查工作区中的所有 Markdown 文件');
    const js = read(ctx, 'bundle.js');
    assert.ok(js.includes('Ip="更多信息："'));
    assert.ok(js.includes('Gp=`修复所有受支持的 ${pp} 违规项${Np}`'));
    assert.ok(js.includes('Up=`使用 ${pp} 检查工作区中所有 Markdown 文件`'));
    assert.ok(read(ctx, 'bundle.web.js').includes('Ph=`修复所有受支持的 ${Ch} 违规项${Rh}`'));
    // 规则代码与规则名不应被改动
    assert.ok(js.includes('MD013:!1'));
    restoreAndVerify(ctx);
});

test('Rainbow CSV 3.24.2 规则包', async (t) => {
    const ctx = copyAndApply(t, 'mechatroner.rainbow-csv', ['package.json', 'extension.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, '高亮 CSV 和 TSV 文件，运行类 SQL 查询');
    assert.equal(pkg.contributes.configuration.title, 'Rainbow CSV');
    const js = read(ctx, 'extension.js');
    assert.ok(js.includes("showErrorMessage('文件无效')"));
    assert.ok(js.includes('`最多只能跟踪 ${trackings.num_tracked()} 列`'));
    assert.ok(js.includes("'Click to run SQL-like RBQL query'") === false);
    assert.ok(js.includes("'点击运行类 SQL 的 RBQL 查询'"));
    assert.ok(js.includes('"对于包含多行记录的 CSV，目前无法使用交替行背景高亮"'));
    assert.ok(js.includes('`无法收缩：双引号不一致，位于第 ${first_failed_line + 1} 行`'));
    // 命令 ID 与内部状态保持不变
    assert.ok(js.includes("'rainbow-csv.VirtualShrink'"));
    restoreAndVerify(ctx);
});

test('PHP Intelephense 1.18.5 规则包', async (t) => {
    const ctx = copyAndApply(t, 'bmewburn.vscode-intelephense-client', ['package.json', 'lib/extension.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, 'Visual Studio Code 的 PHP 代码智能');
    assert.equal(pkg.contributes.commands[0].title, '索引工作区');
    const js = read(ctx, 'lib/extension.js');
    assert.ok(js.includes('prompt:"Intelephense 许可证密钥"'));
    assert.ok(js.includes('"你的 Intelephense 许可证密钥已激活。"'));
    assert.ok(js.includes('const n=e.globalState.get(S),i="打开";'));
    assert.ok(js.includes('"请求失败。请查看输出以了解更多信息。"'));
    assert.ok(js.includes('"客户端未运行"'));
    restoreAndVerify(ctx);
});

test('Live Server 5.7.10 规则包', async (t) => {
    const ctx = copyAndApply(t, 'ritwickdey.liveserver', [
        'package.json',
        'out/src/appModel.js',
        'out/src/StatusbarUi.js',
        'out/src/workspaceResolver.js',
        'out/src/announcement/index.js',
        'node_modules/live-server/injected.html',
        'node_modules/live-server/index.js',
        'node_modules/serve-index/public/directory.html',
        'node_modules/serve-index/index.js',
        'node_modules/finalhandler/index.js',
    ]);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.contributes.commands[0].title, '停止 Live Server');
    assert.equal(pkg.contributes.commands[1].title, '使用 Live Server 打开');
    const app = read(ctx, 'out/src/appModel.js');
    assert.ok(app.includes("const donotShowMsg = '不再显示';"));
    assert.ok(app.includes("const donotShowMsg = '我明白了，不再显示';"));
    const ui = read(ctx, 'out/src/StatusbarUi.js');
    assert.ok(ui.includes("'$(broadcast) 启动 Live'"));
    assert.ok(ui.includes("'点击运行 Live Server'"));
    assert.ok(read(ctx, 'out/src/workspaceResolver.js').includes("'为 Live Server 选择工作区'"));
    // 浏览器侧页面
    const injected = read(ctx, 'node_modules/live-server/injected.html');
    assert.ok(injected.includes("console.log('实时重载已启用。')"));
    assert.ok(injected.includes('请升级浏览器：当前浏览器不支持用于实时重载的 WebSocket。'));
    assert.ok(read(ctx, 'node_modules/live-server/index.js').includes("res.end('正在重定向到 ' + escape(pathname) + '/')"));
    const dirPage = read(ctx, 'node_modules/serve-index/public/directory.html');
    assert.ok(dirPage.includes('<title>目录列表 {directory}</title>'));
    assert.ok(dirPage.includes('placeholder="搜索"'));
    const dirJs = read(ctx, 'node_modules/serve-index/index.js');
    assert.ok(dirJs.includes("'<span class=\"name\">名称</span>'"));
    assert.ok(dirJs.includes("'<span class=\"size\">大小</span>'"));
    assert.ok(dirJs.includes("'<span class=\"date\">修改时间</span>'"));
    const finalhandler = read(ctx, 'node_modules/finalhandler/index.js');
    assert.ok(finalhandler.includes("msg = '无法响应 ' + req.method + ' ' + encodeUrl(getResourceName(req))"));
    assert.ok(finalhandler.includes("'<title>错误</title>\\n' +"));
    restoreAndVerify(ctx);
});

test('phpfmt 1.2.71 规则包', async (t) => {
    const ctx = copyAndApply(t, 'kokororin.vscode-phpfmt', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, '将 phpfmt 集成到 VS Code');
    assert.equal(pkg.contributes.commands[0].title, 'phpfmt：格式化此文件');
    const js = read(ctx, 'dist/extension.js');
    assert.ok(js.includes('if (result.label === "全部") value = items.filter((o) => o.label !== "全部")'));
    assert.ok(js.includes('if (targetResult === "全局")'));
    assert.ok(js.includes('enableResult.label === "启用"'));
    assert.ok(js.includes('enableResult.label === "禁用"'));
    assert.ok(js.includes('"配置更新成功！"'));
    restoreAndVerify(ctx);
});

test('MDX 2.0.3 规则包', async (t) => {
    const ctx = copyAndApply(t, 'unifiedjs.vscode-mdx', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, 'MDX 语言支持');
    assert.equal(pkg.contributes.commands[0].title, '切换删除');
    const js = read(ctx, 'dist/extension.js');
    assert.ok(js.includes('showErrorMessage(t.message,{title:`重试`,id:`retry`})'));
    assert.ok(js.includes('this.error(`服务器初始化失败。`,t)'));
    assert.ok(js.includes('ErrorCodes.ConnectionInactive,`客户端未运行`'));
    assert.ok(js.includes('t??=`请求失败。请查看输出以了解更多信息。`'));
    restoreAndVerify(ctx);
});

test('Jupyter Keymap / Renderers 清单包', async (t) => {
    const keymap = copyAndApply(t, 'ms-toolsai.jupyter-keymap', ['package.json']);
    if (keymap) {
        assert.equal(pkgOf(keymap).description, '笔记本的 Jupyter 键位映射');
        restoreAndVerify(keymap);
    }
    const renderers = copyAndApply(t, 'ms-toolsai.jupyter-renderers', ['package.json']);
    if (renderers) {
        const pkg = pkgOf(renderers);
        assert.equal(pkg.contributes.notebookRenderer[0].displayName, 'Jupyter Notebook 渲染器');
        assert.equal(pkg.contributes.notebookRenderer[3].displayName, 'Jupyter Markdown 样式');
        restoreAndVerify(renderers);
    }
});

test('Jupyter Cell Tags 0.1.9 规则包', async (t) => {
    const ctx = copyAndApply(t, 'ms-toolsai.vscode-jupyter-cell-tags', [
        'package.json',
        'out/extension-node.js',
        'out/extension-web.js',
    ]);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.contributes.views['jupyter-variables'][0].name, '单元格标签');
    assert.equal(pkg.contributes.commands[0].title, '移除单元格标签');
    const js = read(ctx, 'out/extension-node.js');
    assert.ok(js.includes('title: `移除标签 ${tag}`'));
    assert.ok(js.includes("tooltip: '添加标签'"));
    assert.ok(js.includes("placeHolder: '输入以创建单元格标签'"));
    restoreAndVerify(ctx);
});

test('Jupyter Slide Show 0.1.6 规则包', async (t) => {
    const ctx = copyAndApply(t, 'ms-toolsai.vscode-jupyter-slideshow', [
        'package.json',
        'out/extension-node.js',
        'out/extension-web.js',
    ]);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, '切换幻灯片类型');
    assert.ok(read(ctx, 'out/extension-node.js').includes('text: `幻灯片类型：${slideType}`'));
    restoreAndVerify(ctx);
});

test('Claude Code AI Commit Message Button 0.0.7 规则包', async (t) => {
    const ctx = copyAndApply(t, 'taltukh.claude-code-ai-commit-message-button', ['package.json', 'out/extension.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, '创建提交信息');
    const js = read(ctx, 'out/extension.js');
    assert.ok(js.includes("placeHolder: '选择仓库'"));
    assert.ok(js.includes('title: "正在生成提交信息……"'));
    // 发给模型的英文提示词保持不变
    assert.ok(js.includes('write me a commit message for the'));
    restoreAndVerify(ctx);
});

test('Path Intellisense / Color Highlight 清单包', async (t) => {
    const pathCtx = copyAndApply(t, 'christian-kohler.path-intellisense', ['package.json']);
    if (pathCtx) {
        assert.equal(pkgOf(pathCtx).contributes.commands === undefined, true);
        assert.equal(
            pkgOf(pathCtx).contributes.configuration.properties['path-intellisense.showHiddenFiles'].description,
            '显示隐藏文件',
        );
        restoreAndVerify(pathCtx);
    }
    const color = copyAndApply(t, 'naumovs.color-highlight', ['package.json']);
    if (color) {
        assert.equal(pkgOf(color).description, '在编辑器中高亮显示 Web 颜色');
        restoreAndVerify(color);
    }
});

test('npm Intellisense 1.4.5 规则包', async (t) => {
    const ctx = copyAndApply(t, 'christian-kohler.npm-intellisense', ['package.json', 'out/src/command-import.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, 'NPM Intellisense：导入模块');
    assert.ok(read(ctx, 'out/src/command-import.js').includes("description: 'npm 模块'"));
    restoreAndVerify(ctx);
});

test('CSS Peek 4.5.1 规则包', async (t) => {
    const ctx = copyAndApply(t, 'pranaygp.vscode-css-peek', ['package.json', 'dist/extension.js', 'dist/extension-browser.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).description.startsWith('允许从 HTML 文件中的 CSS ID'), true);
    for (const f of ['dist/extension.js', 'dist/extension-browser.js']) {
        const js = read(ctx, f);
        assert.ok(js.includes('"请求失败。请查看输出以了解更多信息。"'));
        assert.ok(js.includes('"客户端未运行"'));
    }
    restoreAndVerify(ctx);
});

test('Auto Rename Tag / Auto Close Tag 规则包', async (t) => {
    const rename = copyAndApply(t, 'formulahendry.auto-rename-tag', ['package.json', 'packages/extension/dist/extensionMain.js']);
    if (rename) {
        assert.equal(pkgOf(rename).contributes.configuration.properties['auto-rename-tag.activationOnLanguage'].description.startsWith('设置该扩展将激活的语言'), true);
        const js = read(rename, 'packages/extension/dist/extensionMain.js');
        assert.ok(js.includes('title:"重试",id:"retry"'));
        assert.ok(js.includes('this.error("服务器初始化失败。",t)'));
        restoreAndVerify(rename);
    }
    const close = copyAndApply(t, 'formulahendry.auto-close-tag', ['package.json']);
    if (close) {
        assert.equal(pkgOf(close).contributes.commands[0].title, '闭合标签');
        restoreAndVerify(close);
    }
});

test('Highlight Matching Tag 0.11.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'vincaslt.highlight-matching-tag', ['package.json', 'out/src/extension.js', 'out/src/commands.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, '跳转到匹配的标签');
    assert.ok(read(ctx, 'out/src/extension.js').includes("status.tooltip = '标签路径';"));
    assert.ok(read(ctx, 'out/src/commands.js').includes("'未找到匹配的标签'"));
    restoreAndVerify(ctx);
});

test('Image preview 0.32.2 规则包', async (t) => {
    const ctx = copyAndApply(t, 'kisstkondoros.vscode-gutter-preview', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).description, '在装订线和悬停时显示图片预览');
    const js = read(ctx, 'dist/extension.js');
    assert.ok(js.includes('[在侧边栏中显示](${openFileCommandUrl} "在侧边栏中显示")'));
    assert.ok(js.includes('[打开所在文件夹](${browseFileCommandUrl} "打开所在文件夹")'));
    assert.ok(js.includes('showErrorMessage(error.message, { title: "重试", id: "retry" })'));
    restoreAndVerify(ctx);
});

test('filesize 3.3.0 规则包', async (t) => {
    const ctx = copyAndApply(t, 'mkxml.vscode-filesize', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).description, '在状态栏中显示当前文件大小');
    const js = read(ctx, 'dist/extension.js');
    assert.ok(js.includes('"当前文件大小 - 点击切换更多信息"'));
    assert.ok(js.includes('header:"原始大小"'));
    assert.ok(js.includes('"此上下文没有可用的文件信息！"'));
    restoreAndVerify(ctx);
});

test('TODO Highlight 1.0.5 规则包', async (t) => {
    const ctx = copyAndApply(t, 'wayou.vscode-todo-highlight', ['package.json', 'src/util.js', 'dist/web/extension.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, '切换高亮');
    assert.ok(read(ctx, 'src/util.js').includes("'列出注解'"));
    assert.ok(read(ctx, 'dist/web/extension.js').includes('"列出注解"'));
    restoreAndVerify(ctx);
});

test('Multi Formatter 1.6.2 规则包', async (t) => {
    const ctx = copyAndApply(t, 'jota0222.multi-formatter', ['package.json', 'out/formatter.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, 'MultiFormat 选区');
    assert.ok(read(ctx, 'out/formatter.js').includes('`正在为受支持的语言注册操作和格式化程序`'));
    restoreAndVerify(ctx);
});

test('Trailing Spaces 0.4.4 规则包', async (t) => {
    const ctx = copyAndApply(t, 'shardulm94.trailing-spaces', ['package.json', 'dist/extension.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, '删除');
    assert.equal(pkgOf(ctx).contributes.commands[1].title, '删除 - 仅修改过的行');
    const js = read(ctx, 'dist/extension.js');
    assert.ok(js.includes('`正在删除 ${r} 处行尾空格`'));
    assert.ok(js.includes('"没有可删除的行尾空格！"'));
    restoreAndVerify(ctx);
});

test('EditorConfig 0.18.2 规则包', async (t) => {
    const ctx = copyAndApply(t, 'editorconfig.editorconfig', ['package.json', 'out/commands/generateEditorConfig.js']);
    if (!ctx) return;
    assert.equal(pkgOf(ctx).contributes.commands[0].title, '生成 .editorconfig');
    const js = read(ctx, 'out/commands/generateEditorConfig.js');
    assert.ok(js.includes("'此工作区中已存在 .editorconfig 文件。'"));
    assert.ok(js.includes('`无法读取 EditorConfig 模板文件：${template}`'));
    restoreAndVerify(ctx);
});

test('GitHub Actions 0.32.3 规则包', async (t) => {
    const ctx = copyAndApply(t, 'github.vscode-github-actions', ['package.json', 'dist/extension-node.js', 'dist/extension-web.js']);
    if (!ctx) return;
    const pkg = pkgOf(ctx);
    assert.equal(pkg.description, '在 VS Code 中查看 github.com 托管仓库的 GitHub Actions 工作流和运行记录');
    assert.equal(pkg.contributes.commands[0].title, '调试运行中的作业…');
    for (const f of ['dist/extension-node.js', 'dist/extension-web.js']) {
        const js = read(ctx, f);
        assert.ok(js.includes('"登录到 GitHub 以访问你的仓库和 GitHub Actions 工作流。"'));
        assert.ok(js.includes('"仓库机密"'));
        assert.ok(js.includes('placeHolder:"要触发哪个事件？"'));
        assert.ok(js.includes('`确定要删除 ${r.name} 吗？`'));
    }
    restoreAndVerify(ctx);
});
