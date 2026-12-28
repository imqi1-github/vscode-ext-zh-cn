'use strict';

// phpfmt 运行期文案（dist/extension.js，未压缩）。
// 注意 "Global"/"Workspace"/"Enable"/"Disable"/"Current"/"All" 同时用于显示和 === 比较，
// 规则将这些短词的所有出现位置一起替换（count 精确约束），保证比较逻辑仍成立。

module.exports = {
    id: 'kokororin.vscode-phpfmt',
    displayName: 'phpfmt',
    testedVersion: '1.2.71',
    notes: 'phpfmt 无 l10n / package.nls；清单显示字段用 manifestTexts，运行期 QuickPick/通知/状态栏/输出通道文案用精确片段替换 dist/extension.js（Enable/Disable/Global/Workspace 等按钮文本与 === 比较同步替换）。',
    edits: {
        'dist/extension.js': [
            // 状态栏与输出通道
            ['"phpfmt: Format failed - syntax errors found"', '"phpfmt：格式化失败 - 发现语法错误"'],
            ['"Getting transformation output"', '"正在获取转换输出"'],
            // 配置写入 QuickPick
            ['"Global"', '"全局"', 2],
            ['"Workspace"', '"工作区"', 1],
            ['"Where to update settings.json?"', '"要在哪里更新 settings.json？"'],
            ['"Configuration updated successfully!"', '"配置更新成功！"'],
            ['"Configuration updated failed!"', '"配置更新失败！"'],
            ['"Choose all of following"', '"选择以下所有项"'],
            ['"All"', '"全部"', 3],
            ['"Enable"', '"启用"', 4],
            ['"Disable"', '"禁用"', 3],
            ['"Current"', '"当前"', 4],
            // 格式化失败日志
            ['"Format failed"', '"格式化失败"', 2],
        ],
    },
};
