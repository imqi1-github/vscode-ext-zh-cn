'use strict';
module.exports = [
    '允许从 HTML 文件中的 CSS ID 和类名字符串跳转到对应的 CSS 定义，支持速览和转到定义。',
    'CSS Peek',
    '控制是否启用。',
    '除类名和 ID 外，还允许从 HTML 标签进行速览。React 组件会被忽略；使用 Angular 时建议禁用此功能',
    '在速览结果中包含预处理器变量定义（例如 SCSS `$foo`、LESS `@foo`）。禁用后将在转到定义和速览中隐藏变量。',
    '应使用该扩展的 VS Code 语言名称列表。',
    '用于过滤可速览文件的文件 glob 列表',
    '启用后，速览目标仅限于当前源文件引用的样式表（例如 HTML 中的 <link rel="stylesheet" href="...">，或 JS/TS/SCSS 中的 `import \'./foo.css\'` / `@import \'foo.css\'`）。在大型 monorepo 中可避免匹配到无关样式表。',
    '启用后，工作区根目录 .gitignore 的模式会合并到 cssPeek.peekToExclude，使速览不会匹配 Git 忽略的文件。不支持否定（!pattern）行和嵌套的 .gitignore 文件。',
    '跟踪 VS Code 与语言服务器之间的通信。',
    '发送匿名使用数据和错误报告以帮助改进 CSS Peek。设为 false 可退出。该扩展还遵循 VS Code 全局的 `telemetry.telemetryLevel` 设置，在那边禁用遥测也会在此禁用。',
];
