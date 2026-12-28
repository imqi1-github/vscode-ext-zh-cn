#!/usr/bin/env node
'use strict';

/**
 * 把一个已安装的扩展目录重新打成最小 VSIX（保留原 package.json 与全部文件，含 node_modules），
 * 仅用于把共享目录里的扩展"原版"复制安装进隔离环境（.isolated-vscode/extensions）：
 *   node scripts/repack-ext-vsix.js <安装目录或扩展ID> [输出目录]
 * 不修改源目录；打包结果：<输出目录>/<publisher>.<name>-<version>.vsix
 */

const fs = require('node:fs');
const path = require('node:path');
const { createZip } = require('../lib/zip');

const CONTENT_TYPES = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension=".json" ContentType="application/json"/>
<Default Extension=".js" ContentType="application/javascript"/>
<Default Extension=".md" ContentType="text/markdown"/>
<Default Extension=".txt" ContentType="text/plain"/>
<Default Extension=".vsixmanifest" ContentType="text/xml"/>
<Default Extension=".png" ContentType="image/png"/>
<Default Extension=".gif" ContentType="image/gif"/>
<Default Extension=".svg" ContentType="image/svg+xml"/>
<Default Extension=".yml" ContentType="text/yaml"/>
<Default Extension=".yaml" ContentType="text/yaml"/>
<Default Extension=".css" ContentType="text/css"/>
<Default Extension=".html" ContentType="text/html"/>
<Default Extension=".wasm" ContentType="application/wasm"/>
<Default Extension=".node" ContentType="application/octet-stream"/>
<Default Extension=".exe" ContentType="application/octet-stream"/>
<Default Extension=".png" ContentType="image/png"/>
<Default Extension=".map" ContentType="application/json"/>
</Types>
`;

function xmlEscape(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function manifest(pkg) {
    const engine = (pkg.engines && pkg.engines.vscode) || '*';
    return `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
	<Metadata>
		<Identity Language="en-US" Id="${xmlEscape(pkg.name)}" Version="${xmlEscape(pkg.version)}" Publisher="${xmlEscape(pkg.publisher)}" />
		<DisplayName>${xmlEscape(pkg.displayName || pkg.name)}</DisplayName>
		<Description xml:space="preserve">${xmlEscape(pkg.description || '')}</Description>
		<Tags>${xmlEscape((pkg.keywords || []).join(','))}</Tags>
		<Categories>${xmlEscape((pkg.categories || []).join(','))}</Categories>
		<GalleryFlags>Public</GalleryFlags>
		<Properties>
			<Property Id="Microsoft.VisualStudio.Code.Engine" Value="${xmlEscape(engine)}" />
			<Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="workspace" />
			<Property Id="Microsoft.VisualStudio.Code.ExecutesCode" Value="true" />
		</Properties>
		<Icon>extension/${xmlEscape(pkg.icon || '')}</Icon>
	</Metadata>
	<Installation>
		<InstallationTarget Id="Microsoft.VisualStudio.Code"/>
	</Installation>
	<Dependencies/>
	<Assets>
		<Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
		<Asset Type="Microsoft.VisualStudio.Code.ExecutesCode" Path="extension/package.json" Addressable="true" />
	</Assets>
</PackageManifest>
`;
}

function listFiles(dir, base = dir, out = []) {
    for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
        const abs = path.join(dir, dirent.name);
        if (dirent.isDirectory()) {
            listFiles(abs, base, out);
        } else if (dirent.isFile()) {
            out.push({ abs, rel: path.relative(base, abs).split(path.sep).join('/') });
        }
    }
    return out;
}

function main() {
    const input = process.argv[2];
    if (!input) {
        console.error('用法: node scripts/repack-ext-vsix.js <安装目录或扩展ID> [输出目录]');
        process.exit(2);
    }
    let dir = path.resolve(input);
    if (!fs.existsSync(path.join(dir, 'package.json'))) {
        const base = 'C:/Users/Admin/.vscode/extensions';
        const names = fs.readdirSync(base);
        const lower = input.toLowerCase();
        const match =
            names.find((name) => name.toLowerCase() === lower) ||
            names.find((name) => name.toLowerCase().startsWith(lower + '-'));
        if (!match) {
            console.error(`找不到扩展目录：${input}`);
            process.exit(2);
        }
        dir = path.join(base, match);
    }
    const outDir = path.resolve(process.argv[3] || path.join(__dirname, '..', '.tmp'));
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const vsixFile = path.join(outDir, `${pkg.publisher}.${pkg.name}-${pkg.version}.vsix`);
    const entries = [
        { path: 'extension.vsixmanifest', content: manifest(pkg) },
        { path: '[Content_Types].xml', content: CONTENT_TYPES },
    ];
    for (const file of listFiles(dir)) {
        // 跳过本工具自己的备份/标记（不应存在，防御性）
        if (file.rel.endsWith('.bak') || file.rel.endsWith('.extzh-created')) continue;
        entries.push({ path: `extension/${file.rel}`, content: fs.readFileSync(file.abs) });
    }
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(vsixFile, createZip(entries));
    console.log(`VSIX: ${vsixFile} (${(fs.statSync(vsixFile).size / 1024 / 1024).toFixed(1)} MB, ${entries.length} entries)`);
}

main();
