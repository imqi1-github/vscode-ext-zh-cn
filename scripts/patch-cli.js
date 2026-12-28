#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { loadPacks, selectPacks } = require('../lib/packs');
const { applyPack, restorePack, getPackStatus, filesForPack } = require('../lib/engine');
const { findInstalled } = require('../lib/locator');

const USAGE = `用法:
  node scripts/patch-cli.js status [--pack <扩展id>]
  node scripts/patch-cli.js check  [--pack <扩展id>] [--dir <扩展目录>]
  node scripts/patch-cli.js apply  [--pack <扩展id>] [--dir <扩展目录>]
  node scripts/patch-cli.js revert [--pack <扩展id>] [--dir <扩展目录>]

  status  查看安装版本、汉化/备份状态、规则兼容性（只读）
  check   试算规则（不写文件、不建备份）
  apply   应用规则（先备份为 .bak，再写入）
  revert  从 .bak 还原并删除备份
  --dir   指定已复制/自定义的扩展目录（单规则包时使用，方便在副本上试验）
`;

function parseArgs(argv) {
    const command = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'status';
    const rest = command === argv[0] ? argv.slice(1) : argv;
    const options = { command };
    for (let i = 0; i < rest.length; i++) {
        const arg = rest[i];
        if (arg === '--pack' || arg === '--dir') {
            const value = rest[++i];
            if (!value) {
                throw new Error(`${arg} 需要一个值`);
            }
            options[arg === '--pack' ? 'pack' : 'dir'] = value;
        } else if (arg === '--help' || arg === '-h') {
            options.help = true;
        } else {
            throw new Error(`未知参数：${arg}`);
        }
    }
    return options;
}

function readVersion(dir) {
    try {
        const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
        return pkg.version || '0.0.0';
    } catch (_) {
        return '未知';
    }
}

function resolveTarget(pack, options) {
    if (options.dir) {
        const dir = path.resolve(options.dir);
        return fs.existsSync(dir) ? { dir, version: readVersion(dir) } : null;
    }
    const found = findInstalled(pack.id);
    return found ? { dir: found.dir, version: found.version } : null;
}

function printStatus(pack, target) {
    const name = pack.displayName || pack.id;
    console.log(`\n[${pack.id}] ${name}`);
    if (!target) {
        console.log('  状态: 未安装（在当前 VS Code 扩展目录中未找到）');
        return;
    }
    const status = getPackStatus(target.dir, pack);
    const state = status.applied ? '已汉化' : status.partial ? '部分汉化' : '未汉化';
    console.log(`  目录: ${target.dir}`);
    console.log(`  版本: 已安装 ${status.version}，规则针对 ${pack.testedVersion || '未标注'}`);
    if (status.versionMismatch) {
        console.log('  提示: 版本不一致，规则校验根据实际匹配结果为准');
    }
    console.log(`  状态: ${state}`);
    console.log(`  规则: ${status.compatible ? '校验通过' : '校验失败'}`);
    for (const error of status.errors) {
        console.log(`    失败 ${error.file}: ${error.message}`);
    }
    for (const item of status.backupStates) {
        const tag = item.hasBackup ? ' [已有备份 .bak]' : item.hasCreatedMarker ? ' [新建文件]' : '';
        console.log(`  文件: ${item.file}${item.hasFile ? '' : '（未创建/缺失）'}${tag}`);
    }
}

function printApplyResult(result) {
    const name = result.id;
    console.log(`\n[${name}] ${result.dryRun ? '试算 check' : '应用 apply'} 版本 ${result.version}`);
    for (const file of result.files) {
        if (file.status === 'error') {
            console.log(`  失败 ${file.file}: ${file.message}`);
            continue;
        }
        let detail;
        if (file.editCount !== undefined) {
            detail = `${file.editCount} 条编辑规则`;
        } else if (file.nlsCount !== undefined) {
            detail = `${file.nlsCount} 条清单 NLS 译文`;
        } else if (file.l10nCount !== undefined) {
            detail = `${file.l10nCount} 条 l10n 运行时译文`;
        } else if (file.fieldCount !== undefined) {
            detail = `${file.textsCount} 处显示文本 + ${file.fieldCount} 个结构字段`;
        } else {
            detail = `${file.manifestCount} 处清单改动`;
        }
        console.log(`  ${file.status}: ${file.file}（${detail}）`);
    }
    if (result.ok) {
        console.log(result.dryRun ? '  结果: 规则全部匹配。' : '  结果: 应用成功，原文件已备份为 .bak。');
    } else {
        console.log('  结果: 失败，未写入任何文件。');
    }
}

function main() {
    let options;
    try {
        options = parseArgs(process.argv.slice(2));
    } catch (error) {
        console.error(error.message);
        console.error(USAGE);
        process.exit(2);
        return;
    }
    if (options.help) {
        console.log(USAGE);
        return;
    }
    const allPacks = loadPacks();
    const packs = selectPacks(allPacks, { ids: options.pack ? [options.pack] : [] });
    if (packs.length === 0) {
        console.error(`未找到匹配的规则包：${options.pack || 'translations/ 目录为空'}`);
        process.exit(2);
        return;
    }
    if (options.dir && packs.length > 1) {
        console.error('使用 --dir 时请通过 --pack 指定单个规则包。');
        process.exit(2);
        return;
    }

    let exitCode = 0;
    for (const pack of packs) {
        const target = resolveTarget(pack, options);
        if (options.command === 'status') {
            printStatus(pack, target);
            continue;
        }
        if (!target) {
            console.log(`\n[${pack.id}] 未安装，跳过。`);
            continue;
        }
        if (options.command === 'check') {
            const result = applyPack(target.dir, pack, { dryRun: true });
            printApplyResult(result);
            if (!result.ok) {
                exitCode = 1;
            }
        } else if (options.command === 'apply') {
            const result = applyPack(target.dir, pack);
            printApplyResult(result);
            if (!result.ok) {
                exitCode = 1;
            }
        } else if (options.command === 'revert') {
            const result = restorePack(target.dir, pack);
            console.log(`\n[${pack.id}] 还原 revert`);
            for (const file of result.files) {
                if (file.status === 'restored') {
                    console.log(`  已还原: ${file.file}`);
                } else if (file.status === 'deleted') {
                    console.log(`  已删除新建文件: ${file.file}`);
                } else if (file.status === 'no-backup') {
                    console.log(`  无备份: ${file.file}`);
                } else if (file.status === 'error') {
                    console.log(`  失败: ${file.file}: ${file.message}`);
                }
            }
            if (!result.ok) {
                exitCode = 1;
            }
        } else {
            console.error(`未知命令：${options.command}`);
            console.error(USAGE);
            process.exit(2);
            return;
        }
    }
    if (options.command === 'apply' && exitCode === 0) {
        console.log('\n提示: 修改的是磁盘上的扩展文件，重新加载 VS Code 窗口后生效。');
    }
    process.exit(exitCode);
}

if (require.main === module) {
    main();
}

module.exports = { filesForPack };
