'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

/**
 * 不经 VS Code API 的扩展定位器（命令行使用；扩展入口优先用 vscode.extensions API）。
 */

function extensionSearchDirs() {
    const home = os.homedir();
    const dirs = [];
    if (process.env.VSCODE_EXTENSIONS_DIR) {
        dirs.push(process.env.VSCODE_EXTENSIONS_DIR);
    }
    dirs.push(
        path.join(home, '.vscode', 'extensions'),
        path.join(home, '.vscode-insiders', 'extensions'),
        path.join(home, '.cursor', 'extensions'),
        path.join(home, '.windsurf', 'extensions'),
    );
    return Array.from(new Set(dirs));
}

function compareVersions(left, right) {
    return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
}

function findInstalled(packId, searchDirs = extensionSearchDirs()) {
    const prefix = `${packId.toLowerCase()}-`;
    const candidates = [];
    for (const baseDir of searchDirs) {
        let entries;
        try {
            entries = fs.readdirSync(baseDir, { withFileTypes: true });
        } catch (_) {
            continue;
        }
        for (const entry of entries) {
            if (!entry.isDirectory() || !entry.name.toLowerCase().startsWith(prefix)) {
                continue;
            }
            const dir = path.join(baseDir, entry.name);
            try {
                const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
                const id = `${pkg.publisher}.${pkg.name}`;
                if (id.toLowerCase() !== packId.toLowerCase()) {
                    continue;
                }
                candidates.push({ id, dir, version: pkg.version || '0.0.0', pkg });
            } catch (_) {
                // 目录不符合扩展结构，忽略
            }
        }
    }
    candidates.sort((left, right) => compareVersions(right.version, left.version));
    return candidates[0] || null;
}

module.exports = {
    extensionSearchDirs,
    findInstalled,
    compareVersions,
};
