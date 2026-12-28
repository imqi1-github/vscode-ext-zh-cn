'use strict';
// 校验 Data Wrangler Webview 译文分片：合法 JSON、键存在于英文表、占位符一致、值含中文且无危险字符。
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const en = JSON.parse(fs.readFileSync(path.join(dir, 'webview-en.json'), 'utf8'));
const ph = (s) => (String(s).match(/\{\d+\}/g) || []).sort().join(',');
let bad = 0;
let total = 0;
const seen = new Set();
for (const file of fs.readdirSync(dir).filter((f) => /^webview-zh-\d+\.json$/.test(f)).sort()) {
    let obj;
    try {
        obj = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    } catch (error) {
        console.log(`${file}: JSON 解析失败：${error.message}`);
        bad++;
        continue;
    }
    let n = 0;
    for (const [id, zh] of Object.entries(obj)) {
        n++;
        if (seen.has(id)) { console.log(`${file}: 重复键 ${id}`); bad++; }
        seen.add(id);
        if (!(id in en)) { console.log(`${file}: 未知键 ${id}`); bad++; continue; }
        if (typeof zh !== 'string' || !/[\u4e00-\u9fff]/.test(zh)) { console.log(`${file}: ${id} 译文无中文`); bad++; }
        if (/["\\\r\n]/.test(zh)) { console.log(`${file}: ${id} 译文含引号/反斜杠/换行`); bad++; }
        if (ph(en[id].raw) !== ph(zh)) { console.log(`${file}: ${id} 占位符不一致（${en[id].raw}）`); bad++; }
        if (zh === en[id].raw) { console.log(`${file}: ${id} 译文与英文相同`); bad++; }
    }
    total += n;
    console.log(`${file}: ${n} 条`);
}
console.log(`合计 ${total} 条，问题 ${bad} 处；英文表共 ${Object.keys(en).length} 条，未译 ${Object.keys(en).length - total} 条`);
process.exitCode = bad ? 1 : 0;
