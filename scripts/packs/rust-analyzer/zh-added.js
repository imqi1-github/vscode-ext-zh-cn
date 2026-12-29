'use strict';
// rust-analyzer 0.3.3170 新增的 4 条清单文案，按英文原文对应。
// 其余 453 条仍由 zh-1.js ~ zh-4.js 按索引对齐提供。
//
// 0.3.3170 同时新增了 problemMatchers / problemPatterns 的 name
// （rustc、rustc-json、rust-panic、rustc-watch）。它们是 tasks.json 以 "$<name>" 引用的
// 标识符，不是显示文案，引擎与清单采集工具都会跳过，不在此表中。
module.exports = {
    // commands[].category：品牌名，保持原样
    'rust-analyzer': 'rust-analyzer',
    // configuration[].title：品牌名，保持原样
    'Rust Analyzer': 'Rust Analyzer',
    // views.explorer[].name
    'Rust Dependencies': 'Rust 依赖',
    // walkthroughs[].steps[].media.altText：品牌名，保持原样
    'rust-analyzer logo': 'rust-analyzer logo',
};
