#!/usr/bin/env node
// Generate the VSCode extension in dist/vscode: all color themes, the extension manifest and the
// files vsce packages alongside it.
// Run fetch-upstream.js and extract-colors.js first, then:
// Usage: node src/vscode/generate-themes.js  (or: npm run generate)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { themeFiles, repoRoot, themeMetadata, vscodeDistDir, vscodeThemesDir } from '../constants.js';
import { resolveAllThemes } from '../extract-colors.js';
import { buildTheme } from './build-theme.js';

// The extension manifest is the root package.json without the fields that only matter for
// developing this repo, plus the generated theme list.
export function writeExtension(themesManifest) {
  const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf-8'));
  const { scripts, devDependencies, type, ...manifest } = pkg;
  manifest.contributes = { themes: themesManifest };

  fs.mkdirSync(vscodeDistDir, { recursive: true });
  fs.writeFileSync(path.join(vscodeDistDir, 'package.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf-8');

  for (const file of ['README.md', 'CHANGELOG.md', 'LICENSE.txt', manifest.icon]) {
    const dest = path.join(vscodeDistDir, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(repoRoot, file), dest);
  }
}

function main() {
  // Start from an empty dist/vscode so renamed or removed themes don't linger.
  fs.rmSync(vscodeDistDir, { recursive: true, force: true });
  fs.mkdirSync(vscodeThemesDir, { recursive: true });

  console.log('Loading upstream themes...');
  const resolvedThemes = resolveAllThemes();

  const themesManifest = [];

  console.log('\nGenerating themes...');
  for (const filename of themeFiles) {
    const metadata = themeMetadata[filename];
    if (!metadata) {
      console.log(`  WARNING: ${filename} not in themeMetadata, skipping`);
      continue;
    }

    buildTheme(filename, metadata.displayName, resolvedThemes);
    themesManifest.push({
      label: metadata.displayName,
      uiTheme: metadata.uiTheme,
      path: `./themes/${filename}`,
    });
  }

  writeExtension(themesManifest);

  console.log(`\nDone! Generated ${themesManifest.length} themes.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
