'use strict';
// 生成 bradlc.vscode-tailwindcss 规则包。
// 该扩展没有 l10n / package.nls，界面与诊断文案硬编码在 dist/*.js 中：
// - package.json：manifestTexts 直接替换显示字段
// - dist/extension.js：输出通道日志、通知按钮、排序命令提示、LanguageClient 提示
// - dist/tailwindServer.js：Tailwind 语言服务诊断、quick fix、补全/hover 文档
// dist/tailwindModeServer.js 是 vscode-css-languageservice 的 .t() 实现，但从未加载 bundle，跳过。

const fs = require('fs');
const path = require('path');

const editsExt = [];
const editsServer = [];
const addExt = (find, replace, count = 1) => editsExt.push({ find, replace, count });
const addServer = (find, replace, count = 1) => editsServer.push({ find, replace, count });

// ============ dist/extension.js ============
// 输出通道日志
addExt('e.appendLine("Locating server\\u2026")', 'e.appendLine("正在定位服务器…")');
addExt('e.appendLine("Booting server...")', 'e.appendLine("正在启动服务器...")');
addExt('e.appendLine("Booting CSS server for Tailwind CSS language mode")', 'e.appendLine("正在为 Tailwind CSS 语言模式启动 CSS 服务器")');
addExt(
    'e.appendLine("Server was not started. Search for Tailwind CSS-related files was taking too long.")',
    'e.appendLine("服务器未启动。搜索 Tailwind CSS 相关文件耗时过长。")',
);
addExt('e.appendLine(`Checking if ${s.fsPath} may be Tailwind-related\\u2026`)', 'e.appendLine(`正在检查 ${s.fsPath} 是否与 Tailwind 相关…`)');

// 排序命令提示
addExt('throw Error(`No active Tailwind project found for file ${f.uri.fsPath}`)', 'throw Error(`未找到文件 ${f.uri.fsPath} 对应的活动 Tailwind 项目`)');
addExt('"no-project":`No active Tailwind project found for file ${f.uri.fsPath}`', '"no-project":`未找到文件 ${f.uri.fsPath} 对应的活动 Tailwind 项目`');
addExt('"An unknown error occurred."', '"发生了未知错误。"');
addExt('`Couldn\\u2019t sort Tailwind classes: ${f?.message}`', '`无法排序 Tailwind 类名：${f?.message}`');

// LanguageClient 通知
addExt('"A request has failed. See the output for more information."', '"请求失败。请查看输出以了解更多信息。"');
// 5 处 "Go to output"：1 处协议按钮 + 4 处比较，必须一起改
addExt('"Go to output"', '"查看输出"', 5);
addExt('{title:"Retry",id:"retry"}', '{title:"重试",id:"retry"}');
addExt('"Server initialization failed."', '"服务器初始化失败。"');
addExt(
    '`The ${this.client.name} server crashed ${this.maxRestartCount+1} times in the last 3 minutes. The server will not be restarted. See the output for more information.`',
    '`The ${this.client.name} 服务器在最近 3 分钟内崩溃了 ${this.maxRestartCount+1} 次。服务器将不会重新启动。请查看输出以了解更多信息。`',
);
addExt('connection to server is erroring. Shutting down server.', '与服务器的连接出错。正在关闭服务器。');
addExt('"Client is not running"', '"客户端未运行"', 3);
addExt('"Notify file events failed."', '"通知文件事件失败。"');
addExt('"Start failed after configuration change"', '"配置更改后启动失败"');
addExt('"Stop failed after configuration change"', '"配置更改后停止失败"');
addExt('"Workspace diagnostic pull failed."', '"拉取工作区诊断失败。"');
addExt('"Converting workspace diagnostics failed."', '"转换工作区诊断失败。"');
addExt('"Stopping server timed out"', '"停止服务器超时"');
addExt('"Stopping the server timed out"', '"停止服务器超时"');
addExt('"Stopping server failed"', '"停止服务器失败"', 2);
addExt('"Tailwind CSS Language Mode"', '"Tailwind CSS 语言模式"');
addExt('Wm="Tailwind CSS IntelliSense"', 'Wm="Tailwind CSS 智能提示"');

// ============ dist/tailwindServer.js ============
// cssConflict
addServer(
    "message:`'${p.className}' applies the same CSS properties as ${yE(l.map(c=>`'${c.className}'`))}.`",
    "message:`'${p.className}' 与 ${yE(l.map(c=>`'${c.className}'`))} 应用了相同的 CSS 属性。`",
);
addServer(
    "message:`'${u.className}' applies the same CSS properties as ${yE(m.map(f=>`'${f.className}'`))}.`",
    "message:`'${u.className}' 与 ${yE(m.map(f=>`'${f.className}'`))} 应用了相同的 CSS 属性。`",
);
addServer(
    "message:`'${u.className}' applies the same CSS ${c.length===1?\"property\":\"properties\"} as ${yE(_.map(g=>`'${g.className}'`))}.`",
    "message:`'${u.className}' 与 ${yE(_.map(g=>`'${g.className}'`))} 应用了相同的 CSS 属性。`",
);
// cssConflict 的列表连接词 "and"、"，"
addServer('?`${t} and ${n}`:`${t}, ${n}`', '?`${t} 和 ${n}`:`${t}、${n}`');

// invalidApply
addServer(
    "`'@apply' cannot be used with '${i}' because it is included in multiple rulesets.`",
    "`'@apply' 不能与 '${i}' 一起使用，因为它被包含在多个规则集中。`",
);
addServer(
    "`'@apply' cannot be used with '${i}' because it is not a utility.`",
    "`'@apply' 不能与 '${i}' 一起使用，因为它不是实用工具类。`",
);
addServer(
    "`'@apply' cannot be used with '${i}' because it is nested inside of an at-rule ('${n.context[0]}').`",
    "`'@apply' 不能与 '${i}' 一起使用，因为它嵌套在 at-rule（'${n.context[0]}'）内部。`",
);
addServer(
    "`'@apply' cannot be used with '${i}' because it is nested inside of at-rules (${n.context.map(r=>`'${r}'`).join(\", \")}).`",
    "`'@apply' 不能与 '${i}' 一起使用，因为它嵌套在 at-rule（${n.context.map(r=>`'${r}'`).join(\"、\")}）内部。`",
);
addServer(
    "`'@apply' cannot be used with '${i}' because its definition includes a pseudo-selector ('${n.pseudo[0]}')`",
    "`'@apply' 不能与 '${i}' 一起使用，因为其定义包含伪选择器（'${n.pseudo[0]}'）`",
);
addServer(
    "`'@apply' cannot be used with '${i}' because its definition includes pseudo-selectors (${n.pseudo.map(r=>`'${r}'`).join(\", \")}).`",
    "`'@apply' 不能与 '${i}' 一起使用，因为其定义包含伪选择器（${n.pseudo.map(r=>`'${r}'`).join(\"、\")}）。`",
);

// invalidScreen
addServer(
    "`The screen '${p.groups.screen}' does not exist in your theme config.`",
    "`主题配置中不存在屏幕 '${p.groups.screen}'。`",
);
addServer('` Did you mean \'${H}\'?`', '` 你是否想输入 \'${H}\'？`');
// invalidVariant
addServer("`The variant '${_}' does not exist.`", "`变体 '${_}' 不存在。`");
addServer('` Did you mean \'${h}\'?`', '` 你是否想输入 \'${h}\'？`');

// deprecatedAtRule
addServer(
    'message:"`@variant` is deprecated for defining custom variants. Use `@custom-variant` instead."',
    'message:"`@variant` 用于定义自定义变体已弃用。请改用 `@custom-variant`。"',
);

// invalidTailwindDirective
addServer(
    "`'@tailwind ${t}' is no longer available in v4. Use '@import \"tailwindcss/preflight\"' instead.`",
    "`'@tailwind ${t}' 在 v4 中不再可用。请改用 '@import \"tailwindcss/preflight\"'。`",
);
addServer(
    "`'@tailwind ${t}' is no longer available in v4. Use '@tailwind utilities' instead.`",
    "`'@tailwind ${t}' 在 v4 中不再可用。请改用 '@tailwind utilities'。`",
);
addServer("`'${t}' is not a valid value.`", "`'${t}' 不是有效的值。`", 2);
addServer('r+=" Did you mean \'base\'?"', 'r+=" 你是否想输入 \'base\'？"');
addServer('r+=` Did you mean \'${s}\'?`', 'r+=` 你是否想输入 \'${s}\'？`');

// recommendedVariantOrder
addServer(
    'message:"Variants are not in the recommended order, which may cause unexpected CSS output."',
    'message:"变体顺序不是推荐顺序，这可能导致意外的 CSS 输出。"',
);

// invalidSourceDirective
addServer(
    'message:"The source directive requires a path to a directory."',
    'message:"source 指令需要一个目录路径。"',
);
addServer(
    'message:`\\`source(${c})\\` is invalid. Did you mean \\`source(none)\\`?`',
    'message:`\\`source(${c})\\` 无效。你是否想使用 \\`source(none)\\`？`',
);
addServer(
    'message:`POSIX-style paths are required with \\`source(\\u2026)\\` but \\`${c}\\` is a Windows-style path.`',
    'message:`使用 \\`source(…)\\` 时需要 POSIX 风格路径，但 \\`${c}\\` 是 Windows 风格路径。`',
);
addServer(
    'message:"`@source none;` is not valid. Did you mean to use `source(none)` on an `@import`?"',
    'message:"`@source none;` 无效。你是否想在 `@import` 上使用 `source(none)`？"',
);
addServer(
    'message:`\\`@source ${H};\\` is invalid.`',
    'message:`\\`@source ${H};\\` 无效。`',
);

// blocklist / canonical classes
addServer(
    'message:`The class "${p.className}" will not be generated as it has been blocklisted`',
    'message:`类 "${p.className}" 已被列入阻止列表，因此不会生成`',
);
addServer(
    'message:`The class \\`${u.className}\\` can be written as \\`${p}\\``',
    'message:`类 \\`${u.className}\\` 可以写成 \\`${p}\\``',
);

// invalidConfigPath（fE）
addServer("let l=`'${oH(t)}' does not exist in your theme config.`", "let l=`主题配置中不存在 '${oH(t)}'。`", 2);
addServer("l+=` Did you mean '${o[0]}'?`", "l+=` 你是否想输入 '${o[0]}'？`");
addServer("reason:`${l} Did you mean '${oH(d)}'?`", "reason:`${l} 你是否想输入 '${oH(d)}'？`");
addServer("reason:`${l} Did you mean '${oH(c)}'?`", "reason:`${l} 你是否想输入 '${oH(c)}'？`");
addServer(
    "let l=`'${oH(t)}' was found but does not resolve to a valid theme value.`",
    "let l=`找到了 '${oH(t)}'，但它无法解析为有效的主题值。`",
);
addServer("l+=` Did you mean something like '${o[0]}'?`", "l+=` 你是否想输入类似 '${o[0]}' 的值？`");

// theme() 运行时错误（rj）
addServer("let u=`'${a}' does not exist in your theme config.`", "let u=`主题配置中不存在 '${a}'。`");
addServer("u+=` Did you mean '${yy([...p,H])}'?`", "u+=` 你是否想输入 '${yy([...p,H])}'？`");
addServer("u+=` '${yy(p)}' has the following valid keys: ${c0e(c)}`", "u+=` '${yy(p)}' 具有以下有效键：${c0e(c)}`");
addServer("u+=` '${yy(c)}' has the following keys: ${a0e(H)}`", "u+=` '${yy(c)}' 具有以下键：${a0e(H)}`");
addServer("u+=` '${yy(c)}' is not an object.`", "u+=` '${yy(c)}' 不是对象。`");
addServer("u+=` Your theme has the following top-level keys: ${a0e(e.theme)}`", "u+=` 你的主题具有以下顶层键：${a0e(e.theme)}`");
addServer("let u=`'${a}' was found but does not resolve to a string.`", "let u=`找到了 '${a}'，但它无法解析为字符串。`");
addServer("u+=` Did you mean something like '${yy([...r,p[0]])}'?`", "u+=` 你是否想输入类似 '${yy([...r,p[0]])}' 的值？`");
addServer("throw i.error(`The '${a}' screen does not exist in your theme.`)", "throw i.error(`你的主题中不存在屏幕 '${a}'。`)");

// quick fix / code action 标题
addServer('title:"Extract to new rule"', 'title:"提取为新规则"');
addServer("title:`Replace with '${i}'`", "title:`替换为 '${i}'`");
addServer(
    'title:`Delete ${yE(n.otherClassNames.map(i=>`\'${i.className}\'`))}`',
    'title:`删除 ${yE(n.otherClassNames.map(i=>`\'${i.className}\'`))}`',
);

// 配置加载失败警告（@/tailwindCSS/warn）
addServer('vZ(n,"Tailwind CSS is unable to load your config file",K)', 'vZ(n,"Tailwind CSS 无法加载你的配置文件",K)');

// 源码大小提示
addServer('title:`Generates ${i.format(s.size)} classes`', 'title:`生成 ${i.format(s.size)} 个类`');
addServer('title:`At least ${wae(p)} of CSS`', 'title:`至少 ${wae(p)} 的 CSS`');
addServer('title:"This may slow down your bundler/browser"', 'title:"这可能会拖慢你的打包器/浏览器"');

// 补全说明（--value/--modifier 支持类型）
addServer(
    '`Support theme values from \\`${a}-*\\``',
    '`支持来自 \\`${a}-*\\` 的主题值`',
);
addServer('"Support integer values, e.g. `{utility}-6`"', '"支持整数值，例如 `{utility}-6`"');
addServer(
    '"Support numeric values in increments of 0.25, e.g. `{utility}-6` and `{utility}-7.25`"',
    '"支持以 0.25 为步长的数值，例如 `{utility}-6` 和 `{utility}-7.25`"',
);
addServer(
    '"Support integer percentage values, e.g. `{utility}-50%` and `{utility}-21%`"',
    '"支持整数百分比值，例如 `{utility}-50%` 和 `{utility}-21%`"',
);
addServer('"Support fractions, e.g. `{utility}-1/5` and `{utility}-16/9`"', '"支持分数，例如 `{utility}-1/5` 和 `{utility}-16/9`"');
addServer('"Support arbitrary integer values, e.g. `{utility}-[123]`"', '"支持任意整数值，例如 `{utility}-[123]`"');
addServer(
    '"Support arbitrary numeric values, e.g. `{utility}-[10]` and `{utility}-[10.234]`"',
    '"支持任意数值，例如 `{utility}-[10]` 和 `{utility}-[10.234]`"',
);
addServer(
    '"Support arbitrary percentage values, e.g. `{utility}-[10%]` and `{utility}-[10.234%]`"',
    '"支持任意百分比值，例如 `{utility}-[10%]` 和 `{utility}-[10.234%]`"',
);
addServer(
    '"Support arbitrary fractions, e.g. `{utility}-[1/5]` and `{utility}-[16/9]`"',
    '"支持任意分数，例如 `{utility}-[1/5]` 和 `{utility}-[16/9]`"',
);
addServer(
    '"Support arbitrary color values, e.g. `{utility}-[#639]` and `{utility}-[oklch(44.03% 0.1603 303.37)]`"',
    '"支持任意颜色值，例如 `{utility}-[#639]` 和 `{utility}-[oklch(44.03% 0.1603 303.37)]`"',
);
addServer(
    '"Support arbitrary angle, e.g. `{utility}-[12deg]` and `{utility}-[0.21rad]`"',
    '"支持任意角度值，例如 `{utility}-[12deg]` 和 `{utility}-[0.21rad]`"',
);
addServer(
    `"Support arbitrary URL functions, e.g. \`{utility}-['url(\\u2026)']\`"`,
    '"支持任意 URL 函数，例如 `{utility}[\'url(…)\']`"',
);

// 补全说明（--value() / --modifier()）
addServer(
    'documentation:{kind:"markdown",value:"Reference a value based on the name of the utility. e.g. the `md` in `text-md`"}',
    'documentation:{kind:"markdown",value:"根据工具类的名称引用值，例如 `text-md` 中的 `md`。"}',
);
addServer(
    'documentation:{kind:"markdown",value:"Reference a value based on the utility\'s modifier. e.g. the `6` in `text-md/6`"}',
    'documentation:{kind:"markdown",value:"根据工具类的修饰符引用值，例如 `text-md/6` 中的 `6`。"}',
);

// @theme 选项说明（注意源码拼写 overriden）
addServer(
    `"Don't emit CSS variables for imported theme values."`,
    '"不为导入的主题值生成 CSS 变量。"',
    2,
);
addServer(
    `"Don't emit CSS variables for these theme values."`,
    '"不为这些主题值生成 CSS 变量。"',
    2,
);
addServer(
    `"Inline imported theme values into generated utilities instead of using \`var(\\u2026)\`."`,
    '"将导入的主题值内联到生成的工具类中，而不是使用 `var(…)`。"',
    2,
);
addServer(
    `"Inline these theme values into generated utilities instead of using \`var(\\u2026)\`."`,
    '"将这些主题值内联到生成的工具类中，而不是使用 `var(…)`。"',
    2,
);
addServer(
    '"Always emit imported theme values into the CSS file instead of only when used."',
    '"始终将导入的主题值生成到 CSS 文件中，而不是仅在用到时生成。"',
    2,
);
addServer(
    '"Always emit these theme values into the CSS file instead of only when used."',
    '"始终将这些主题值生成到 CSS 文件中，而不是仅在用到时生成。"',
    2,
);
addServer(
    '"Allow imported theme values to be overriden by JS configs and plugins."',
    '"允许 JS 配置和插件覆盖导入的主题值。"',
);
addServer(
    '"Allow these theme values to be overriden by JS configs and plugins."',
    '"允许 JS 配置和插件覆盖这些主题值。"',
);

// hover 文档（@tailwind / @apply / @layer / @theme 等指令）
const hoverDocs = [
    [
        String.raw`This injects Tailwind\u2019s base styles and any base styles registered by plugins.`,
        '注入 Tailwind 的基础样式以及插件注册的任何基础样式。',
    ],
    [
        String.raw`This injects Tailwind\u2019s base styles, which is a combination of Normalize.css and some additional base styles.`,
        '注入 Tailwind 的基础样式，它由 Normalize.css 和一些额外的基础样式组合而成。',
    ],
    [
        String.raw`This injects Tailwind\u2019s component classes and any component classes registered by plugins.`,
        '注入 Tailwind 的组件类以及插件注册的任何组件类。',
    ],
    [
        String.raw`This injects Tailwind\u2019s utility classes and any utility classes registered by plugins.`,
        '注入 Tailwind 的工具类以及插件注册的任何工具类。',
    ],
    [
        'Use this directive to control where Tailwind injects the utility variants.',
        '使用此指令控制 Tailwind 注入工具变体的位置。',
    ],
    [
        'This directive is considered an advanced escape hatch and it is recommended to omit it whenever possible. If omitted, Tailwind will append these classes to the very end of your stylesheet by default.',
        '此指令被视为高级逃生舱，建议尽可能省略。如果省略，Tailwind 默认会将这些类追加到样式表的最末尾。',
    ],
    [
        'Use this directive to control where Tailwind injects the responsive variations of each utility.',
        '使用此指令控制 Tailwind 注入每个工具的响应式变体的位置。',
    ],
    [
        'If omitted, Tailwind will append these classes to the very end of your stylesheet by default.',
        '如果省略，Tailwind 默认会将这些类追加到样式表的最末尾。',
    ],
    [
        'Use the \\`@tailwind\\` directive to insert Tailwind\\u2019s \\`base\\`, \\`components\\`, \\`utilities\\` and \\`${e.jit&&ii(e.version,"2.1.99")?"variants":"screens"}\\` styles into your CSS.',
        '使用 \\`@tailwind\\` 指令将 Tailwind 的 \\`base\\`、\\`components\\`、\\`utilities\\` 和 \\`${e.jit&&ii(e.version,"2.1.99")?"variants":"screens"}\\` 样式插入到你的 CSS 中。',
    ],
    [
        String.raw`The \`@screen\` directive allows you to create media queries that reference your breakpoints by name instead of duplicating their values in your own CSS.`,
        String.raw`\`@screen\` 指令允许你创建按名称引用断点的媒体查询，而无需在自己的 CSS 中重复断点值。`,
    ],
    [
        String.raw`Use \`@apply\` to inline any existing utility classes into your own custom CSS.`,
        String.raw`使用 \`@apply\` 将任意现有工具类内联到自定义 CSS 中。`,
    ],
    [
        String.raw`Use the \`@layer\` directive to tell Tailwind which "bucket" a set of custom styles belong to. Valid layers are \`base\`, \`components\`, and \`utilities\`.`,
        String.raw`使用 \`@layer\` 指令告诉 Tailwind 一组自定义样式属于哪个“层”。有效的层有 \`base\`、\`components\` 和 \`utilities\`。`,
    ],
    [
        String.raw`You can generate \`responsive\`, \`hover\`, \`focus\`, \`active\`, and other variants of your own utilities by wrapping their definitions in the \`@variants\` directive.`,
        String.raw`你可以通过将自定义工具类的定义包裹在 \`@variants\` 指令中，来生成 \`responsive\`、\`hover\`、\`focus\`、\`active\` 等变体。`,
    ],
    [
        String.raw`You can generate responsive variants of your own classes by wrapping their definitions in the \`@responsive\` directive.`,
        String.raw`你可以通过将自定义类的定义包裹在 \`@responsive\` 指令中，来生成其响应式变体。`,
    ],
    [
        String.raw`Use the \`@config\` directive to specify which config file Tailwind should use when compiling that CSS file.`,
        String.raw`使用 \`@config\` 指令指定 Tailwind 在编译该 CSS 文件时应使用哪个配置文件。`,
    ],
    [
        String.raw`Use the \`@theme\` directive to specify which config file Tailwind should use when compiling that CSS file.`,
        String.raw`使用 \`@theme\` 指令指定 Tailwind 在编译该 CSS 文件时应使用哪个配置文件。`,
    ],
    [
        String.raw`Use the \`@utility\` directive to define a custom utility.`,
        String.raw`使用 \`@utility\` 指令定义自定义工具类。`,
    ],
    [
        String.raw`Use the \`@custom-variant\` directive to define a custom variant or override an existing one.`,
        String.raw`使用 \`@custom-variant\` 指令定义自定义变体或覆盖现有变体。`,
    ],
    [
        String.raw`Use the \`@source\` directive to scan additional files for classes.`,
        String.raw`使用 \`@source\` 指令扫描额外文件以查找类名。`,
    ],
    [
        String.raw`Use the \`@source not\` directive to ignore files when scanning.`,
        String.raw`使用 \`@source not\` 指令在扫描时忽略文件。`,
    ],
    [
        String.raw`Use the \`@plugin\` directive to include a JS plugin in your Tailwind CSS build.`,
        String.raw`使用 \`@plugin\` 指令在 Tailwind CSS 构建中引入 JS 插件。`,
    ],
    [
        String.raw`Use the \`@variant\` directive to use a variant in CSS.`,
        String.raw`使用 \`@variant\` 指令在 CSS 中使用变体。`,
    ],
    [
        String.raw`Use the \`@slot\` directive to define where rules go in a custom variant.`,
        String.raw`使用 \`@slot\` 指令定义规则在自定义变体中的位置。`,
    ],
];
for (const [find, replace] of hoverDocs) {
    addServer(find, replace);
}
addServer('[Tailwind CSS Documentation](', '[Tailwind CSS 文档](', 21);

// ============ package.json 显示字段 ============
const manifestTexts = {
    'Intelligent Tailwind CSS tooling for VS Code': '为 VS Code 提供智能的 Tailwind CSS 工具。',
    'Tailwind CSS: Show Output': 'Tailwind CSS: 显示输出',
    'Tailwind CSS: Sort Selection': 'Tailwind CSS: 排序所选类名',
    'Enable class name completions when using Emmet-style syntax, for example `div.bg-red-500.uppercase`':
        '启用 Emmet 风格语法下的类名补全，例如 `div.bg-red-500.uppercase`',
    'Enable features in languages that are not supported by default. Add a mapping here between the new language and an already supported language.\n E.g.: `{"plaintext": "html"}`':
        '为默认不支持的语言启用这些功能。在此处添加新语言与已支持语言之间的映射。\n例如：`{"plaintext": "html"}`',
    'Configure glob patterns to exclude from all IntelliSense features. Inherits all glob patterns from the `#files.exclude#` setting.':
        '配置要从所有智能提示功能中排除的 glob 模式。会继承 `#files.exclude#` 设置中的所有 glob 模式。',
    'The HTML attributes for which to provide class completions, hover previews, linting etc.':
        '要提供类名补全、悬停预览、代码检查等功能的 HTML 属性。',
    'The function or tagged template literal names for which to provide class completions, hover previews, linting etc.':
        '要提供类名补全、悬停预览、代码检查等功能的函数或标签模板字符串名称。',
    'Enable autocomplete suggestions.': '启用自动补全建议。',
    'Enable hovers.': '启用悬停提示。',
    'Enable code actions.': '启用代码操作。',
    'Enable code lens.': '启用代码透镜。',
    'Controls whether the editor should render inline color decorators for Tailwind CSS classes and helper functions.':
        '控制编辑器是否为 Tailwind CSS 类名和辅助函数显示内联颜色装饰器。',
    'Enable linting. Rules can be configured individually using the `tailwindcss.lint.*` settings':
        '启用代码检查。可使用 `tailwindcss.lint.*` 设置分别配置各项规则。',
    'Class names on the same HTML element which apply the same CSS property or properties':
        '同一 HTML 元素上应用相同 CSS 属性的类名',
    'Unsupported use of the [`@apply` directive](https://tailwindcss.com/docs/functions-and-directives/#apply)':
        '[`@apply` 指令](https://tailwindcss.com/docs/functions-and-directives/#apply)的不受支持的用法',
    'Unknown screen name used with the [`@screen` directive](https://tailwindcss.com/docs/functions-and-directives/#screen)':
        '[`@screen` 指令](https://tailwindcss.com/docs/functions-and-directives/#screen)中使用了未知的屏幕名称',
    'Unknown variant name used with the [`@variants` directive](https://tailwindcss.com/docs/functions-and-directives/#variants)':
        '[`@variants` 指令](https://tailwindcss.com/docs/functions-and-directives/#variants)中使用了未知的变体名称',
    'Deprecated Tailwind CSS at-rules': '已弃用的 Tailwind CSS at-rule',
    'Unknown or invalid path used with the [`theme` helper](https://tailwindcss.com/docs/functions-and-directives/#theme)':
        '[`theme` 辅助函数](https://tailwindcss.com/docs/functions-and-directives/#theme)中使用了未知或无效的路径',
    'Unknown value used with the [`@tailwind` directive](https://tailwindcss.com/docs/functions-and-directives/#tailwind)':
        '[`@tailwind` 指令](https://tailwindcss.com/docs/functions-and-directives/#tailwind)中使用了未知的值',
    'Class variants not in the recommended order (applies in [JIT mode](https://tailwindcss.com/docs/just-in-time-mode) only)':
        '类变体未按推荐顺序排列（仅适用于 [JIT 模式](https://tailwindcss.com/docs/just-in-time-mode)）',
    'Usage of class names that have been blocklisted via `@source not inline(…)`':
        '使用了通过 `@source not inline(…)` 列入阻止列表的类名',
    'Indicate when utilities may be written in a more optimal form': '当工具类可以用更优形式书写时给出提示',
    'Manually specify the Tailwind config file or files that should be read to provide IntelliSense features. Can either be a single string value, or an object where each key is a config file path and each value is a glob or array of globs representing the set of files that the config file applies to.':
        '手动指定提供智能提示功能时应读取的 Tailwind 配置文件。可以是单个字符串值，也可以是一个对象：每个键是配置文件路径，每个值是表示该配置文件所适用文件集合的 glob 或 glob 数组。',
    'Show `px` equivalents for `rem` CSS values.': '为 `rem` CSS 值显示等价的 `px` 值。',
    'Root font size in pixels. Used to convert `rem` CSS values to their `px` equivalents. See `#tailwindCSS.showPixelEquivalents#`.':
        '根字体大小（像素）。用于将 `rem` CSS 值转换为等价的 `px` 值。参见 `#tailwindCSS.showPixelEquivalents#`。',
    'Enable the Node.js inspector agent for the language server and listen on the specified port.':
        '为语言服务器启用 Node.js 检查器代理并监听指定端口。',
    'Traces the communication between VS Code and the Tailwind CSS Language Server.':
        '跟踪 VS Code 与 Tailwind CSS 语言服务器之间的通信。',
};

const pack = {
    id: 'bradlc.vscode-tailwindcss',
    displayName: 'Tailwind CSS IntelliSense',
    testedVersion: '0.16.0',
    notes: 'Tailwind CSS IntelliSense 无 l10n / package.nls，界面文案硬编码在 dist/extension.js 与 dist/tailwindServer.js；规则包用 manifestTexts 翻译清单字段，用精确片段替换翻译运行期日志/通知/诊断/补全与 hover 文档。dist/tailwindModeServer.js 为 vscode-css-languageservice，其 .t() 未加载任何 bundle，跳过。',
    manifestTexts,
    files: {
        'dist/extension.js': { edits: editsExt },
        'dist/tailwindServer.js': { edits: editsServer },
    },
};

const outPath = path.join(__dirname, '..', 'translations', 'bradlc.vscode-tailwindcss.json');
fs.writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log('生成规则包:', outPath);
console.log('  manifestTexts:', Object.keys(manifestTexts).length, '条');
console.log('  extension.js edits:', editsExt.length, '条');
console.log('  tailwindServer.js edits:', editsServer.length, '条');
