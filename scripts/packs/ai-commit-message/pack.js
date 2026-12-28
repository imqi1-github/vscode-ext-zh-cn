'use strict';

// Claude Code AI Commit Message Button 运行期文案（out/extension.js，约 9.7KB）。
// LLM 提示词（发给 Claude 的英文 prompt）不翻译，仅翻译 VS Code 界面上的通知/占位符。

module.exports = {
    id: 'taltukh.claude-code-ai-commit-message-button',
    displayName: 'Claude Code AI Commit Message Button',
    testedVersion: '0.0.7',
    notes: 'Claude Code AI Commit Message Button 无 l10n / package.nls；清单显示字段用 manifestTexts，运行期通知/占位符/进度标题用精确片段替换 out/extension.js。',
    edits: {
        'out/extension.js': [
            ["'Git extension not available'", "'Git 扩展不可用'"],
            ["'No Git repository found'", "'未找到 Git 仓库'"],
            ["placeHolder: 'Select repository'", "placeHolder: '选择仓库'"],
            ['title: "Generating commit message..."', 'title: "正在生成提交信息……"'],
            ['`Commit message set for ${targetRepo.rootUri.fsPath}!`', '`已为 ${targetRepo.rootUri.fsPath} 设置提交信息！`'],
            ['`Error: ${error.message}`', '`错误：${error.message}`'],
            ["'No changes found (staged or unstaged)'", "'未发现更改（已暂存或未暂存）'"],
            ["'Unable to generate commit message'", "'无法生成提交信息'"],
            ['`Failed to generate commit message: ${error.message}`', '`生成提交信息失败：${error.message}`'],
        ],
    },
};
