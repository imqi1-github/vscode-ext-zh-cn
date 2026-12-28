'use strict';

// Rainbow CSV 运行期文案（extension.js，非压缩）。
// 大部分通知字符串出现在 showErrorMessage / showWarningMessage / showInformationMessage /
// showInputBox / report_progress / 状态栏按钮 tooltip 中；只替换显示文案，命令 ID 与状态栏按钮的
// text 字面量（如 'Rainbow On'/'Rainbow Off'）属于内部逻辑，不改。

const sq = (t) => `'${t}'`;
const dq = (t) => `"${t}"`;

module.exports = {
    id: 'mechatroner.rainbow-csv',
    displayName: 'Rainbow CSV',
    testedVersion: '3.24.2',
    notes: 'Rainbow CSV 无 l10n / package.nls；清单显示字段用 manifestTexts，运行期通知/进度/输入框提示/状态栏按钮 tooltip 与面板标题用精确片段替换 extension.js。',
    edits: {
        'extension.js': [
            // 行内数据显示 / 状态栏按钮
            [sq('Choose CSV Dialect'), sq('选择 CSV 方言')],
            [sq('Choose Separator...'), sq('选择分隔符…')],
            [sq('Click to choose Dynamic CSV separator'), sq('点击选择动态 CSV 分隔符')],
            [sq('Shrink'), sq('收缩'), 2],
            [sq('Align'), sq('对齐'), 2],
            [sq('Query'), sq('查询')],
            [sq('Copy Back'), sq('复制返回')],
            ['`Copy to parent table: ${parent_basename}`', '`复制到父表：${parent_basename}`'],
            [sq('Click to remove virtual alignment from this file'), sq('点击移除此文件的虚拟对齐')],
            [sq('Click to virtually align'), sq('点击进行虚拟对齐')],
            [sq('Click to shrink table - trim whitespaces from fields'), sq('点击收缩表格 - 裁剪字段中的空白')],
            [sq('Click to align table with extra whitespaces'), sq('点击用额外空白对齐表格')],
            [sq('Click to run SQL-like RBQL query'), sq('点击运行类 SQL 的 RBQL 查询')],

            // 普通通知
            [sq('Unable to track comments'), sq('无法跟踪注释')],
            ['`Unable to track more than ${trackings.num_tracked()} columns`', '`最多只能跟踪 ${trackings.num_tracked()} 列`'],
            [sq('Invalid file'), sq('文件无效')],
            [sq('Unable to preview file'), sq('无法预览文件'), 2],
            [
                sq('Rainbow CSV: The file is not big enough, showing the full file instead. Use this preview for files larger than 1MB'),
                sq('Rainbow CSV：文件不够大，将显示完整文件。此预览适用于大于 1MB 的文件'),
            ],
            [
                dq('Alternating row background highlighting is currently unavailable for CSVs with multiline records'),
                dq('对于包含多行记录的 CSV，目前无法使用交替行背景高亮'),
            ],
            [sq('No trailing whitespaces found, skipping'), sq('未发现行尾空白，跳过')],
            [sq('Success: You can now Paste (Ctrl+V) into Sheets'), sq('成功：现在可以粘贴（Ctrl+V）到 Sheets')],
            [
                sq('Success: You can now Paste the fragment (Ctrl+V) in makdown format'),
                sq('成功：现在可以按 Markdown 格式粘贴片段（Ctrl+V）'),
            ],

            // 进度消息（report_progress）
            [sq('Shrinking columns'), sq('正在收缩列')],
            [sq('Calculating column statistics'), sq('正在计算列统计信息')],
            [sq('Preparing final alignment'), sq('正在准备最终对齐')],
            [sq('Aligning columns'), sq('正在对齐列')],
            [sq('sampling lines'), sq('正在抽样行')],
            [sq('converting to tsv'), sq('正在转换为 TSV')],
            [sq('aligning columns'), sq('正在对齐列')],

            // 输入框提示
            [dq('Input table name to use in RBQL JOIN expressions instead of table path'), dq('输入要在 RBQL JOIN 表达式中代替表路径使用的表名')],
            [sq('Enter column number (1-based)'), sq('输入列号（从 1 开始）')],
            [sq('Please enter a positive number'), sq('请输入正数')],

            // 单行错误（show_single_line_error）
            [sq('Unable to set header line: no separator specified'), sq('无法设置表头行：未指定分隔符')],
            [sq('Unable to set header line for non-file documents'), sq('无法为非文件文档设置表头行')],
            [sq('Unable to set virtual header: no separator specified'), sq('无法设置虚拟表头：未指定分隔符')],
            [sq('Unable to edit column names for non-file documents'), sq('无法为非文件文档编辑列名')],
            [
                sq('Unable to enter column edit mode: make sure that no text is selected and only one cursor is active'),
                sq('无法进入列编辑模式：请确保未选中任何文本且只有一个活动光标'),
            ],
            [sq('Multicursor column edit works only for files smaller than 10000 lines.'), sq('多光标列编辑仅适用于小于 10000 行的文件。')],
            [sq('Unable to use this document as join table'), sq('无法将此文档用作连接表')],
            [
                dq('Unable to re-enable rainbow highlighting automatically, select filetype manually or select a new separator with cursor.'),
                dq('无法自动重新启用彩虹高亮，请手动选择文件类型或使用光标选择新分隔符。'),
            ],
            [dq('Unable to restore original language'), dq('无法恢复原始语言')],
            [dq('Selection is empty'), dq('选区为空')],
            [sq('This command is currently unavailable in web mode.'), sq('此命令在 Web 模式下不可用。'), 3],
            [dq('Selected policy can only be used with whitespace separator'), dq('所选策略只能与空白分隔符一起使用')],
            [dq('Double quote separator in incompatible with double quote escape policy'), dq('双引号分隔符与双引号转义策略不兼容')],
            [dq('Separator is empty'), dq('分隔符为空')],
            [dq('Selected policy is empty or not supported'), dq('所选策略为空或不受支持')],
            [sq('Unable to parse JSON report'), sq('无法解析 JSON 报告')],
            [sq('Unable to open RBQL result document'), sq('无法打开 RBQL 结果文档'), 2],
            [sq('UDFs are currently not supported in web version'), sq('Web 版本目前不支持 UDF')],
            [dq('Unable to run RBQL: file has unsaved changes'), dq('无法运行 RBQL：文件有未保存的更改')],
            [dq('Unable to run RBQL for this file'), dq('无法对此文件运行 RBQL')],
            [
                sq('Python backend for RBQL is not supported in web version, please use JavaScript backend.'),
                sq('Web 版本不支持 RBQL 的 Python 后端，请使用 JavaScript 后端。'),
            ],
            [sq('Input error'), sq('输入错误'), 2],
            [sq('RBQL Console'), sq('RBQL 控制台')],
            [sq('RBQL warning: '), sq('RBQL 警告：')],
            [sq('Unable to copy: Something went wrong'), sq('无法复制：出现错误')],
            [sq('Unable to copy fragment with multiline fields'), sq('无法复制包含多行字段的片段'), 2],
            [
                sq('Unable to copy fragment containing tabs inside some of the fields because it will interfere with the resulting table structure'),
                sq('无法复制某些字段内含制表符的片段，因为这会破坏结果表格结构'),
            ],
            [sq('Unable to copy fragment with variable number of fields in records'), sq('无法复制各记录字段数不定的片段')],
            [
                sq('Unable to copy fragment as a markdown table - must have at least 2 records: header and a data row'),
                sq('无法将片段复制为 Markdown 表格 - 至少需要 2 条记录：表头行和一条数据行'),
            ],
            [sq('Go to column is only available for CSV files'), sq('“转到列”仅适用于 CSV 文件')],
            [sq('Unable to determine dialect for this file'), sq('无法确定此文件的方言')],
            [sq('Cannot go to column: cursor is on a comment line'), sq('无法转到列：光标位于注释行')],
            [sq('Unable to parse the current record'), sq('无法解析当前记录')],
            [sq('Unable to locate the target column'), sq('无法定位目标列')],
            ['`Column ${target_column + 1} does not exist. This record has ${num_columns} column(s).`', '`列 ${target_column + 1} 不存在。此记录共有 ${num_columns} 列。`'],
            [
                '`Unable to shrink: Inconsistent double quotes at line ${first_failed_line + 1}`',
                '`无法收缩：双引号不一致，位于第 ${first_failed_line + 1} 行`',
            ],
            [
                '`Unable to align: Inconsistent double quotes at line ${first_failed_line + 1}`',
                '`无法对齐：双引号不一致，位于第 ${first_failed_line + 1} 行`',
            ],
            [sq('Unable to get join table header: '), sq('无法获取连接表表头：')],
            [sq('Whole doc alignment stats were reset'), sq('整篇文档的对齐统计已重置')],
            [sq('Failed to reset whole doc alignment stats'), sq('重置整篇文档的对齐统计失败')],
        ],
    },
};
