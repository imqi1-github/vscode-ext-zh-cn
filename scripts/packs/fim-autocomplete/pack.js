'use strict';
// FIM Autocomplete 运行期字符串替换（dkruyt.fim-autocomplete 0.4.0，out/extension.js）。
// 注意：out/extension.js 约 19MB，含大量第三方依赖（core/llm 等）；这里只处理扩展自身 UI 文案。

module.exports = {
    id: 'dkruyt.fim-autocomplete',
    displayName: 'FIM Autocomplete',
    testedVersion: '0.4.0',
    notes: 'FIM Autocomplete 无 l10n / package.nls；清单显示字段用 manifestTexts，运行期通知/状态栏/快速选择/输出通道文案用精确片段替换。out/extension.js 约 19MB，规则只覆盖扩展自身 UI 字符串（不含第三方 LLM 客户端库）。',
    edits: {
        'out/extension.js': [
            // 模型选择
            ['`Autocomplete is using ${desc.provider}/${desc.model}.`', '`自动补全正在使用 ${desc.provider}/${desc.model}。`'],
            [
                '`"${desc.model}" doesn\'t look like a code model. Autocomplete works best with a fill-in-the-middle model such as qwen2.5-coder, codestral or deepseek-coder.`',
                '`"${desc.model}" 看起来不是代码模型。自动补全最适合 qwen2.5-coder、codestral、deepseek-coder 等 fill-in-the-middle 模型。`',
            ],
            ['"Keep it"', '"保留"'],
            ['"Pick another"', '"重新选择"', 2],
            ['`Asking ${desc.provider} which models are available\\u2026`', '`正在向 ${desc.provider} 询问可用的模型…`'],
            ['"$(pencil) Enter a provider id manually\\u2026"', '"$(pencil) 手动输入提供商 ID…"'],
            ['"Any of the ~60 providers this extension supports."', '"本扩展支持的约 60 家提供商中的任意一家。"'],
            ['"Autocomplete model \\u2014 1/3: provider"', '"自动补全模型 — 1/3：提供商"', 2],
            ['"Providers marked FIM have a native fill-in-the-middle endpoint"', '"标有 FIM 的提供商拥有原生 fill-in-the-middle 端点"'],
            ['"Autocomplete model \\u2014 2/3: API base URL"', '"自动补全模型 — 2/3：API 基础 URL"'],
            ['"Leave blank to use the provider\'s default"', '"留空使用提供商的默认值"'],
            ['"Autocomplete model \\u2014 2/3: API key"', '"自动补全模型 — 2/3：API 密钥"'],
            ['"Leave blank if this provider doesn\'t need one"', '"如果该提供商不需要，请留空"'],
            ['"Autocomplete model \\u2014 3/3: model"', '"自动补全模型 — 3/3：模型"', 2],
            ['"Models reported by the provider"', '"提供商报告的模型"'],
            ['"Suggested models for this provider"', '"该提供商的建议模型"'],
            ['"$(pencil) Enter a model name manually\\u2026"', '"$(pencil) 手动输入模型名称…"'],
            ['"Model name"', '"模型名称"', 1],
            [
                '`Could not list models for "${desc.provider}". Enter the model name as the provider expects it.`',
                '`无法列出 "${desc.provider}" 的模型。请按提供商期望的名称输入模型名。`',
            ],
            ['"Model name is required"', '"必须填写模型名称"'],
            ['"Provider id"', '"提供商 ID"', 1],
            ['"Provider id is required"', '"必须填写提供商 ID"'],
            ['"code model"', '"代码模型"'],
            ['label: "Local",\n      kind: vscode10.QuickPickItemKind.Separator', 'label: "本地",\n      kind: vscode10.QuickPickItemKind.Separator'],
            ['"Hosted"', '"托管"'],
            ['"Local models. Native FIM support."', '"本地模型。原生 FIM 支持。"'],
            ['"Local models via an OpenAI-compatible server."', '"通过 OpenAI 兼容服务器使用的本地模型。"'],
            ['"Self-hosted inference server. Native FIM support."', '"自托管推理服务器。原生 FIM 支持。"'],
            ['"Local server with NPU/GPU acceleration."', '"带 NPU/GPU 加速的本地服务器。"'],
            ['"Codestral is purpose-built for FIM."', '"Codestral 专为 FIM 打造。"'],
            ['"deepseek-coder has native FIM support."', '"deepseek-coder 具有原生 FIM 支持。"'],
            ['"Mercury Coder, a diffusion code model."', '"Mercury Coder，扩散式代码模型。"'],
            ['"Hosted open models with FIM support."', '"支持 FIM 的托管开源模型。"'],
            ['"Hosted models with FIM support."', '"支持 FIM 的托管模型。"'],
            ['"Also any gateway speaking the OpenAI API \\u2014 set apiBase."', '"也可以是任何兼容 OpenAI API 的网关 — 请设置 apiBase。"'],

            // 首次安装引导 / 迁移提示
            ['"FIM Autocomplete needs a model before it can suggest anything."', '"FIM 自动补全需要先配置模型才能给出建议。"'],
            ['"Select model"', '"选择模型"'],
            [
                'is now one setting per field \\u2014 ${EXTENSION_NAME}.provider, ${EXTENSION_NAME}.model, ${EXTENSION_NAME}.apiBase and ${EXTENSION_NAME}.apiKey \\u2014 so they can be edited in the Settings UI. Your model was moved across.',
                '现在按字段拆分为独立设置 — ${EXTENSION_NAME}.provider、${EXTENSION_NAME}.model、${EXTENSION_NAME}.apiBase 和 ${EXTENSION_NAME}.apiKey — 因此可在设置界面中编辑。你的模型已自动迁移。',
            ],
            ['"Open Settings"', '"打开设置"'],
            ['`Could not open the tutorial: ${message}`', '`无法打开教程：${message}`'],

            // 激活失败提示（按钮与比较同步替换）
            ['"Error activating the FIM Autocomplete extension."', '"激活 FIM 自动补全扩展时出错。"'],
            ['"View Logs"', '"查看日志"', 2],
            ['"Retry"', '"重试"', 2],

            // 错误处理 / 安装模型
            ['"Show logs"', '"查看日志"', 2],
            ['"Autocomplete Error"', '"自动补全错误"'],
            ['"Setup Instructions"', '"安装说明"', 3],
            ['"Start Lemonade"', '"启动 Lemonade"', 3],
            ['"Download Ollama"', '"下载 Ollama"', 2],
            ['"Start Ollama"', '"启动 Ollama"', 3],
            ['"Install Model"', '"安装模型"'],
            ['`Model "${modelName}" is not found in Ollama. You need to install it.`', '`Ollama 中未找到模型 "${modelName}"，需要先安装。`'],
            ['`Installing model \'${modelName}\'`', '`正在安装模型 \'${modelName}\'`'],
            ['`Failed to install \'${modelName}\': ${message}`', '`安装 \'${modelName}\' 失败：${message}`'],
            ['"Missing LLM Provider"', '"缺少 LLM 提供商"'],
            [
                '`LLM provider \'${llmProvider.providerName}\' does not support installing models`',
                '`LLM 提供商 \'${llmProvider.providerName}\' 不支持安装模型`',
            ],

            // 状态栏与快速菜单
            ['"Click to enable autocomplete"', '"点击启用自动补全"'],
            ['"Autocomplete is enabled"', '"自动补全已启用"'],
            ['"Autocomplete is paused"', '"自动补全已暂停"'],
            ['"$(circle-slash) Disable autocomplete"', '"$(circle-slash) 禁用自动补全"', 2],
            ['"$(check) Enable autocomplete"', '"$(check) 启用自动补全"', 2],
            ['"$(debug-pause) Pause autocomplete"', '"$(debug-pause) 暂停自动补全"', 2],
            ['"$(server) Select model\\u2026"', '"$(server) 选择模型…"'],
            ['"$(gear) Open settings"', '"$(gear) 打开设置"'],
            ['"$(book) Open tutorial"', '"$(book) 打开教程"'],
            ['"No model configured yet"', '"尚未配置模型"'],
            ['"A file to try autocomplete in"', '"用于试用自动补全的文件"'],
            ['"All autocomplete options"', '"所有自动补全选项"'],
            ['"Autocomplete"', '"自动补全"'],
            ['`Current: ${model.providerName}/${model.model}`', '`当前：${model.providerName}/${model.model}`'],

            // 输出通道 / 统计
            [
                '`Logging is off. Set "${EXTENSION_NAME}.debug": true in settings to record completions here.`',
                '`日志记录已关闭。在设置中开启 "${EXTENSION_NAME}.debug": true 以在此记录补全。`',
            ],
            [
                '"No completions recorded yet this session. Numbers appear once suggestions have been shown and accepted or dismissed."',
                '"本次会话尚未记录任何补全。建议显示并被接受或忽略后才会出现统计数字。"',
            ],
            ['"by model"', '"按模型"'],
            [
                '`--- completion stats (this session, last ${summary.shown}) ---`',
                '`--- 补全统计（本次会话，最近 ${summary.shown} 条）---`',
            ],
            ['"Run FIM: Show Completion Stats for the full breakdown."', '"运行 FIM: 显示完成统计 查看完整明细。"'],
        ],
    },
};
