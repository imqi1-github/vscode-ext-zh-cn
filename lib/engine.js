'use strict';

/**
 * 补丁引擎：与 vscode 解耦，扩展入口和命令行共用。
 *
 * 每个规则包（translations/<扩展id>.json）针对一个已安装扩展目录工作，支持三类机制：
 *   1. package.json 显示字段直接替换（manifestTexts）+ 结构字段补充（packageJsonSet，
 *      例如给本身没有声明 l10n 的扩展补上 "l10n": "./l10n"）；
 *   2. 源码/产物精确片段替换（files.<相对路径>.edits，每条必须命中预期次数）；
 *   3. 官方本地化资源注入：
 *      - packageNlsZhCn -> package.nls.zh-cn.json（清单 %key% 占位符翻译）
 *      - l10nBundleZhCn -> l10n/bundle.l10n.zh-cn.json（vscode.l10n.t 运行时翻译；
 *        VS Code 扩展宿主按界面语言 appLanguage 只加载 bundle.l10n.<locale>.json，
 *        不加载默认 bundle.l10n.json，因此这里不生成默认包）
 *
 * 备份与还原：
 *   - 修改已有文件前复制为 <文件>.bak（已存在不覆盖）；
 *   - 新建文件时写入 <文件>.extzh-created 标记，还原时删除新建文件与标记；
 *   - 重打总是以原版（.bak）或规则重新计算，结果幂等。
 * 任一文件计划失败则整包中止，不写任何文件。
 */

const fs = require('fs');
const path = require('path');

const DISPLAY_FIELDS = new Set([
    'title',
    'name',
    'description',
    'markdownDescription',
    'shortTitle',
    'category',
    'detail',
    'contents',
    'enumDescriptions',
    'displayName',
    'userDescription',
    'deprecationMessage',
    'markdownDeprecationMessage',
    'altText',
]);

/**
 * contributes 下这些数组的元素 `name` 是协议标识符，不是显示文案：
 *   problemMatchers[].name —— tasks.json 里以 "$<name>" 引用；
 *   problemPatterns[].name —— problemMatchers 里以名称引用。
 * 翻译它们会让用户已有的任务配置失效，因此即使 `name` 在显示字段白名单里也不翻译。
 */
const IDENTIFIER_SECTIONS = new Set(['problemMatchers', 'problemPatterns']);

const CREATED_MARKER_SUFFIX = '.extzh-created';

class PatchError extends Error {}

function backupPathFor(filePath) {
    return `${filePath}.bak`;
}

function markerPathFor(filePath) {
    return `${filePath}${CREATED_MARKER_SUFFIX}`;
}

function countOccurrences(content, needle) {
    if (!needle) {
        throw new PatchError('规则的 find 不能为空');
    }
    let count = 0;
    let index = 0;
    while ((index = content.indexOf(needle, index)) !== -1) {
        count++;
        index += needle.length;
    }
    return count;
}

function applyEdits(content, edits) {
    let result = content;
    const details = [];
    const list = edits || [];
    list.forEach((edit, index) => {
        if (!edit || typeof edit.find !== 'string' || typeof edit.replace !== 'string') {
            throw new PatchError(`第 ${index + 1} 条规则缺少 find/replace`);
        }
        const expected = edit.count === undefined ? 1 : edit.count;
        const actual = countOccurrences(result, edit.find);
        if (actual !== expected) {
            const preview = edit.find.replace(/\s+/g, ' ').slice(0, 70);
            throw new PatchError(`第 ${index + 1} 条规则匹配 ${actual} 处，预期 ${expected} 处：${preview}`);
        }
        result = result.split(edit.find).join(edit.replace);
        details.push({
            index: index + 1,
            count: actual,
            preview: edit.find.replace(/\s+/g, ' ').slice(0, 80),
        });
    });
    return { content: result, details };
}

function detectIndent(text) {
    const match = text.match(/\n([ \t]+)"/);
    return match ? match[1] : '  ';
}

function stringifyJson(value, indent, eol) {
    let result = JSON.stringify(value, null, indent);
    if (eol === '\r\n') {
        result = result.replace(/\n/g, '\r\n');
    }
    return `${result}${eol}`;
}

function translateText(value, texts, applied) {
    if (Object.prototype.hasOwnProperty.call(texts, value)) {
        applied.push({ from: value, to: texts[value] });
        return texts[value];
    }
    return value;
}

function walkDisplay(node, texts, applied, section = '') {
    if (node === null || typeof node !== 'object') {
        return;
    }
    if (Array.isArray(node)) {
        for (const item of node) {
            walkDisplay(item, texts, applied, section);
        }
        return;
    }
    for (const [key, value] of Object.entries(node)) {
        if (value === null || typeof value !== 'object') {
            const isIdentifier = key === 'name' && IDENTIFIER_SECTIONS.has(section);
            if (typeof value === 'string' && DISPLAY_FIELDS.has(key) && !isIdentifier) {
                node[key] = translateText(value, texts, applied);
            }
            continue;
        }
        if (key === 'enumDescriptions' && Array.isArray(value)) {
            for (let i = 0; i < value.length; i++) {
                if (typeof value[i] === 'string') {
                    value[i] = translateText(value[i], texts, applied);
                }
            }
            continue;
        }
        walkDisplay(value, texts, applied, key);
    }
}

function processManifest(content, pack) {
    const texts = pack.manifestTexts || {};
    const hasTexts = Object.keys(texts).length > 0;
    const hasSet = pack.packageJsonSet && Object.keys(pack.packageJsonSet).length > 0;
    const hasL10n = pack.l10nBundleZhCn && Object.keys(pack.l10nBundleZhCn).length > 0;
    if (!hasTexts && !hasSet && !hasL10n) {
        return { content, applied: [], fieldChanges: [] };
    }
    let pkg;
    try {
        pkg = JSON.parse(content);
    } catch (error) {
        throw new PatchError(`package.json 解析失败：${error.message}`);
    }
    const applied = [];
    const fieldChanges = [];
    if (hasTexts) {
        if (typeof pkg.description === 'string') {
            pkg.description = translateText(pkg.description, texts, applied);
        }
        walkDisplay(pkg.contributes, texts, applied, 'contributes');
    }
    if (hasSet) {
        for (const [key, value] of Object.entries(pack.packageJsonSet)) {
            if (JSON.stringify(pkg[key]) !== JSON.stringify(value)) {
                pkg[key] = value;
                fieldChanges.push({ key, value });
            }
        }
    }
    if (hasL10n && (typeof pkg.l10n !== 'string' || pkg.l10n === '')) {
        pkg.l10n = './l10n';
        fieldChanges.push({ key: 'l10n', value: './l10n' });
    }
    if (applied.length === 0 && fieldChanges.length === 0) {
        // 没有任何改动时保持原文件字节不变
        return { content, applied, fieldChanges };
    }
    const indent = detectIndent(content);
    const eol = content.includes('\r\n') ? '\r\n' : '\n';
    return {
        content: stringifyJson(pkg, indent, eol),
        applied,
        fieldChanges,
    };
}

function translateManifest(content, texts) {
    const result = processManifest(content, { manifestTexts: texts });
    return { content: result.content, applied: result.applied };
}

function atomicWriteSync(filePath, content) {
    const tmp = `${filePath}.extzh-tmp-${process.pid}`;
    fs.writeFileSync(tmp, content, 'utf8');
    try {
        fs.renameSync(tmp, filePath);
    } catch (error) {
        try {
            fs.unlinkSync(tmp);
        } catch (_) {
            // 忽略清理失败
        }
        throw error;
    }
}

function readInstalledVersion(extensionDir) {
    try {
        const pkg = JSON.parse(fs.readFileSync(path.join(extensionDir, 'package.json'), 'utf8'));
        return pkg.version || '0.0.0';
    } catch (_) {
        return '0.0.0';
    }
}

function readOriginalFile(filePath) {
    const backup = backupPathFor(filePath);
    const marker = markerPathFor(filePath);
    if (fs.existsSync(marker)) {
        return undefined;
    }
    if (fs.existsSync(backup)) {
        return fs.readFileSync(backup, 'utf8');
    }
    if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf8');
    }
    return undefined;
}

function readOriginalManifest(extensionDir) {
    const content = readOriginalFile(path.join(extensionDir, 'package.json'));
    if (content === undefined) {
        return {};
    }
    try {
        return JSON.parse(content);
    } catch (_) {
        return {};
    }
}

function l10nBaseRel(pack, extensionDir) {
    const pkg = readOriginalManifest(extensionDir);
    let dir = typeof pkg.l10n === 'string' && pkg.l10n ? pkg.l10n : (pack.l10nDir || './l10n');
    dir = dir.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
    if (!dir || dir.startsWith('/') || dir.split('/').includes('..')) {
        throw new PatchError('无效的 l10n 目录');
    }
    return dir;
}

function targetFiles(pack, extensionDir) {
    const files = [];
    const hasManifestTexts = pack.manifestTexts && Object.keys(pack.manifestTexts).length > 0;
    const hasPackageJsonSet = pack.packageJsonSet && Object.keys(pack.packageJsonSet).length > 0;
    const hasPackageNls = pack.packageNlsZhCn && Object.keys(pack.packageNlsZhCn).length > 0;
    const hasL10n = pack.l10nBundleZhCn && Object.keys(pack.l10nBundleZhCn).length > 0;
    if (hasManifestTexts || hasPackageJsonSet || hasL10n) {
        files.push({ relPath: 'package.json', kind: 'manifest' });
    }
    if (hasPackageNls) {
        files.push({ relPath: 'package.nls.zh-cn.json', kind: 'packageNls' });
    }
    if (hasL10n) {
        const base = l10nBaseRel(pack, extensionDir);
        // VS Code 扩展宿主只加载 bundle.l10n.<locale>.json（如 zh-cn）；
        // 默认的 bundle.l10n.json 仅用于构建期提取英文串，运行时不需要，也不应生成。
        files.push({ relPath: `${base}/bundle.l10n.zh-cn.json`, kind: 'l10nZhCn' });
    }
    const manifestEdits = [];
    for (const [relPath, config] of Object.entries(pack.files || {})) {
        if (relPath === 'package.json') {
            // package.json 只能有一个处理计划（否则清单翻译会被覆盖而静默丢失）：
            // 把它的片段规则并入 manifest 计划，在显示字段翻译之后应用。
            manifestEdits.push(...(config && config.edits ? config.edits : []));
            continue;
        }
        files.push({ relPath, kind: 'edits', edits: config && config.edits ? config.edits : [] });
    }
    if (manifestEdits.length > 0) {
        const entry = files.find((item) => item.relPath === 'package.json');
        if (entry) {
            entry.edits = manifestEdits;
        } else {
            files.push({ relPath: 'package.json', kind: 'edits', edits: manifestEdits });
        }
    }
    return files;
}

function planJsonTarget(target, existedOriginally) {
    const backup = backupPathFor(target);
    const marker = markerPathFor(target);
    const hasBackup = fs.existsSync(backup);
    const hasMarker = fs.existsSync(marker);
    const targetExists = fs.existsSync(target);
    const current = targetExists ? fs.readFileSync(target, 'utf8') : undefined;
    if (!existedOriginally) {
        return { target, backup, marker, hasBackup, hasMarker, existedOriginally: false, current, baseText: undefined };
    }
    let baseText;
    if (hasBackup) {
        baseText = fs.readFileSync(backup, 'utf8');
    } else if (targetExists) {
        baseText = current;
    } else {
        baseText = '';
    }
    return { target, backup, marker, hasBackup, hasMarker, existedOriginally: true, current, baseText };
}

function existedBeforeApply(target) {
    if (fs.existsSync(markerPathFor(target))) {
        return false;
    }
    if (fs.existsSync(backupPathFor(target))) {
        return true;
    }
    return fs.existsSync(target);
}

function buildMergedJson(baseText, additions, indentFallback = '  ') {
    let baseObj = {};
    let indent = indentFallback;
    let eol = '\n';
    if (baseText !== undefined) {
        if (baseText.trim() !== '') {
            try {
                baseObj = JSON.parse(baseText);
            } catch (error) {
                throw new PatchError(`JSON 解析失败：${error.message}`);
            }
        }
        indent = detectIndent(baseText);
        eol = baseText.includes('\r\n') ? '\r\n' : '\n';
    }
    const merged = { ...baseObj };
    let added = 0;
    for (const [key, value] of Object.entries(additions)) {
        if (!Object.prototype.hasOwnProperty.call(merged, key)) {
            added++;
        }
        merged[key] = value;
    }
    return {
        content: stringifyJson(merged, indent, eol),
        added,
        existing: baseObj,
    };
}

function planPack(extensionDir, pack) {
    const plans = [];
    const errors = [];
    let entries = [];
    try {
        entries = targetFiles(pack, extensionDir);
    } catch (error) {
        errors.push({ file: 'l10n', message: error.message });
        return { plans, errors };
    }
    for (const entry of entries) {
        const relPath = entry.relPath;
        try {
            const target = path.join(extensionDir, ...relPath.split('/'));
            if (entry.kind === 'edits' || entry.kind === 'manifest') {
                if (!fs.existsSync(target)) {
                    throw new PatchError('文件不存在');
                }
                const backup = backupPathFor(target);
                const hasBackup = fs.existsSync(backup);
                const base = hasBackup ? backup : target;
                const original = fs.readFileSync(base, 'utf8');
                const current = fs.readFileSync(target, 'utf8');
                let next;
                let info;
                if (entry.kind === 'manifest') {
                    const result = processManifest(original, pack);
                    // 清单显示字段翻译之后，再应用针对 package.json 的片段规则
                    // （如 label 这类不在 DISPLAY_FIELDS 白名单里的显示字段）
                    const extra = entry.edits && entry.edits.length > 0 ? applyEdits(result.content, entry.edits) : null;
                    next = extra ? extra.content : result.content;
                    info = {
                        manifestCount: result.applied.length + result.fieldChanges.length + (extra ? extra.details.length : 0),
                        textsCount: result.applied.length,
                        fieldCount: result.fieldChanges.length,
                        editCount: extra ? extra.details.length : 0,
                    };
                } else {
                    const result = applyEdits(original, entry.edits);
                    next = result.content;
                    info = { editCount: result.details.length, details: result.details };
                }
                plans.push({
                    relPath, target, backup, marker: markerPathFor(target), hasBackup,
                    existedOriginally: true, original, current, next, kind: entry.kind, info,
                });
            } else if (entry.kind === 'packageNls') {
                if (fs.existsSync(path.join(extensionDir, 'package.nls.json'))) {
                    const baseNlsPath = path.join(extensionDir, 'package.nls.json');
                    const originalNls = readOriginalFile(baseNlsPath) ?? fs.readFileSync(baseNlsPath, 'utf8');
                    let baseNls;
                    try {
                        baseNls = JSON.parse(originalNls);
                    } catch (error) {
                        throw new PatchError(`package.nls.json 解析失败：${error.message}`);
                    }
                    const missing = Object.keys(pack.packageNlsZhCn).filter((key) => !Object.prototype.hasOwnProperty.call(baseNls, key));
                    if (missing.length > 0) {
                        throw new PatchError(`译文 key 不在 package.nls.json 中：${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ' 等' : ''}`);
                    }
                }
                const existed = existedBeforeApply(target);
                const base = planJsonTarget(target, existed);
                const merged = buildMergedJson(base.baseText, pack.packageNlsZhCn);
                plans.push({
                    ...base,
                    relPath,
                    existedOriginally: existed,
                    original: base.baseText,
                    next: merged.content,
                    kind: entry.kind,
                    info: { nlsCount: Object.keys(pack.packageNlsZhCn).length },
                });
            } else if (entry.kind === 'l10nZhCn') {
                const existed = existedBeforeApply(target);
                const base = planJsonTarget(target, existed);
                const merged = buildMergedJson(base.baseText, pack.l10nBundleZhCn);
                plans.push({
                    ...base,
                    relPath,
                    existedOriginally: existed,
                    original: base.baseText,
                    next: merged.content,
                    kind: entry.kind,
                    info: { l10nCount: Object.keys(pack.l10nBundleZhCn).length },
                });
            } else {
                throw new PatchError(`未知的处理类型：${entry.kind}`);
            }
        } catch (error) {
            errors.push({ file: relPath, message: error.message });
        }
    }
    return { plans, errors };
}

function makeResult(pack, extensionDir, version, plan, errors, dryRun) {
    const files = plan.plans.map((entry) => {
        const changed = entry.current !== entry.next;
        let status;
        if (dryRun) {
            status = changed ? 'would-change' : 'no-change';
        } else {
            status = changed ? 'applied' : 'unchanged';
        }
        if (!entry.existedOriginally && dryRun && changed) {
            status = 'would-create';
        }
        if (!entry.existedOriginally && !dryRun && changed) {
            status = 'created';
        }
        const fileResult = { file: entry.relPath, status };
        if (entry.kind === 'manifest') {
            fileResult.manifestCount = entry.info.manifestCount;
            fileResult.textsCount = entry.info.textsCount;
            fileResult.fieldCount = entry.info.fieldCount;
        } else if (entry.kind === 'edits') {
            fileResult.editCount = entry.info.editCount;
        } else if (entry.kind === 'packageNls') {
            fileResult.nlsCount = entry.info.nlsCount;
        } else {
            fileResult.l10nCount = entry.info.l10nCount;
        }
        return fileResult;
    });
    for (const error of errors) {
        files.push({ file: error.file, status: 'error', message: error.message });
    }
    const versionMismatch = pack.testedVersion && version !== pack.testedVersion;
    return {
        ok: errors.length === 0,
        id: pack.id,
        version,
        testedVersion: pack.testedVersion,
        versionMismatch: Boolean(versionMismatch),
        dryRun: Boolean(dryRun),
        files,
        errors,
        plan,
    };
}

/**
 * 应用规则包。dryRun=true 时只校验/报告，不创建备份、不写文件。
 */
function applyPack(extensionDir, pack, options = {}) {
    const dryRun = Boolean(options.dryRun);
    const version = readInstalledVersion(extensionDir);
    const { plans, errors } = planPack(extensionDir, pack);
    const result = makeResult(pack, extensionDir, version, { plans }, errors, dryRun);
    if (errors.length > 0 || dryRun) {
        return result;
    }
    const writeErrors = [];
    for (const entry of plans) {
        try {
            const currentExists = fs.existsSync(entry.target);
            const currentNow = currentExists ? fs.readFileSync(entry.target, 'utf8') : undefined;
            if (!entry.existedOriginally) {
                if (currentNow !== entry.next) {
                    fs.mkdirSync(path.dirname(entry.target), { recursive: true });
                    atomicWriteSync(entry.target, entry.next);
                }
                if (!fs.existsSync(entry.marker)) {
                    fs.writeFileSync(entry.marker, 'created by vscode-ext-zh-cn\n', 'utf8');
                }
                continue;
            }
            if (entry.next === entry.original && !entry.hasBackup && currentNow === entry.original) {
                // 规则没有产生任何变化，无需备份。
                continue;
            }
            if (!fs.existsSync(entry.backup)) {
                fs.copyFileSync(entry.target, entry.backup);
            }
            if (entry.next !== currentNow) {
                atomicWriteSync(entry.target, entry.next);
            }
        } catch (error) {
            writeErrors.push({ file: entry.relPath, message: error.message });
        }
    }
    if (writeErrors.length > 0) {
        result.ok = false;
        result.errors = writeErrors;
        for (const error of writeErrors) {
            result.files.push({ file: error.file, status: 'error', message: error.message });
        }
    }
    return result;
}

/**
 * 从 .bak / 新建标记还原规则包涉及的文件。
 */
function restorePack(extensionDir, pack, options = {}) {
    const dryRun = Boolean(options.dryRun);
    const results = [];
    let entries = [];
    try {
        entries = targetFiles(pack, extensionDir);
    } catch (error) {
        return { ok: false, id: pack.id, dryRun, files: [{ file: 'l10n', status: 'error', message: error.message }] };
    }
    for (const entry of entries) {
        const relPath = entry.relPath;
        const target = path.join(extensionDir, ...relPath.split('/'));
        const backup = backupPathFor(target);
        const marker = markerPathFor(target);
        if (fs.existsSync(marker)) {
            if (dryRun) {
                results.push({ file: relPath, status: 'would-delete' });
                continue;
            }
            try {
                if (fs.existsSync(target)) {
                    fs.unlinkSync(target);
                }
                fs.unlinkSync(marker);
                const parent = path.dirname(target);
                if (parent !== extensionDir && fs.readdirSync(parent).length === 0) {
                    fs.rmdirSync(parent);
                }
                results.push({ file: relPath, status: 'deleted' });
            } catch (error) {
                results.push({ file: relPath, status: 'error', message: error.message });
            }
            continue;
        }
        if (!fs.existsSync(backup)) {
            results.push({ file: relPath, status: 'no-backup' });
            continue;
        }
        if (dryRun) {
            results.push({ file: relPath, status: 'would-restore' });
            continue;
        }
        try {
            fs.copyFileSync(backup, target);
            fs.unlinkSync(backup);
            results.push({ file: relPath, status: 'restored' });
        } catch (error) {
            results.push({ file: relPath, status: 'error', message: error.message });
        }
    }
    return {
        ok: results.every((item) => item.status !== 'error'),
        id: pack.id,
        dryRun,
        files: results,
    };
}

/**
 * 查询安装版本、备份/新建状态、规则校验结果。
 */
function getPackStatus(extensionDir, pack) {
    const version = readInstalledVersion(extensionDir);
    let entries = [];
    try {
        entries = targetFiles(pack, extensionDir);
    } catch (error) {
        return {
            id: pack.id,
            version,
            testedVersion: pack.testedVersion,
            versionMismatch: Boolean(pack.testedVersion && version !== pack.testedVersion),
            applied: false,
            partial: false,
            backupStates: [],
            compatible: false,
            errors: [{ file: 'l10n', message: error.message }],
        };
    }
    // 只有规则会改动的文件才需要备份/新建标记。package.json 在规则不含 manifestTexts /
    // packageJsonSet（或 l10n 字段已存在）时不会产生改动，也就不会有 .bak，不应因此判为“部分汉化”。
    // 判断依据是“原版 → 补丁结果”是否有差异（original !== next），在应用前后都稳定成立；
    // 不能用 current !== next，因为应用后 current 已经等于 next，会把已改好的文件误判为无需处理。
    const plan = planPack(extensionDir, pack);
    const backupStates = entries.map((entry) => {
        const target = path.join(extensionDir, ...entry.relPath.split('/'));
        const backup = backupPathFor(target);
        const marker = markerPathFor(target);
        const planned = plan.plans.find((item) => item.relPath === entry.relPath);
        return {
            file: entry.relPath,
            hasFile: fs.existsSync(target),
            hasBackup: fs.existsSync(backup),
            hasCreatedMarker: fs.existsSync(marker),
            needsPatch: Boolean(planned && planned.original !== planned.next),
        };
    });
    const effective = backupStates.filter((item) => item.needsPatch);
    const coveredCount = effective.filter((item) => item.hasBackup || item.hasCreatedMarker).length;
    const applied = effective.length > 0 && coveredCount === effective.length;
    const partial = coveredCount > 0 && coveredCount < effective.length;
    return {
        id: pack.id,
        version,
        testedVersion: pack.testedVersion,
        versionMismatch: Boolean(pack.testedVersion && version !== pack.testedVersion),
        applied,
        partial,
        backupStates,
        compatible: plan.errors.length === 0,
        errors: plan.errors,
    };
}

function filesForPack(pack, extensionDir) {
    return targetFiles(pack, extensionDir).map((entry) => entry.relPath);
}

module.exports = {
    PatchError,
    DISPLAY_FIELDS,
    IDENTIFIER_SECTIONS,
    applyEdits,
    translateManifest,
    processManifest,
    applyPack,
    restorePack,
    getPackStatus,
    filesForPack,
    backupPathFor,
    markerPathFor,
    countOccurrences,
};
