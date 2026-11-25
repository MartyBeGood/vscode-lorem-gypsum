#!/usr/bin/env node
// Generate the Zed extension in dist/zed: the theme family (all variants in one file, as Zed
// extensions expect), extension.toml and the license the Zed extension registry requires.
// Run fetch-upstream.js and extract-colors.js first, then:
// Usage: node src/zed/generate-themes.js  (or: npm run generate)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { themeFiles, repoRoot, zedDistDir, zedThemesDir } from '../constants.js';
import { resolveAllThemes } from '../extract-colors.js';
import { buildTheme } from './build-theme.js';

export const zedThemePath = path.join(zedThemesDir, 'lorem-gypsum.json');

export function buildThemeFamily(resolvedThemes) {
  const family = {
    $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
    name: 'Lorem Gypsum',
    author: 'Markus Nölle',
    themes: themeFiles.map((filename) => buildTheme(filename, resolvedThemes)),
  };

  fs.mkdirSync(zedThemesDir, { recursive: true });
  fs.writeFileSync(zedThemePath, JSON.stringify(family, null, 2) + '\n', 'utf-8');
  console.log(`  ${path.relative(repoRoot, zedThemePath)} (${family.themes.length} themes)`);
}

export function writeExtension() {
  fs.mkdirSync(zedDistDir, { recursive: true });
  fs.copyFileSync(path.join(repoRoot, 'src', 'zed', 'extension.toml'), path.join(zedDistDir, 'extension.toml'));
  fs.copyFileSync(path.join(repoRoot, 'LICENSE.txt'), path.join(zedDistDir, 'LICENSE.txt'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Start from an empty dist/zed so nothing stale gets committed.
  fs.rmSync(zedDistDir, { recursive: true, force: true });

  console.log('Loading upstream themes...');
  const resolvedThemes = resolveAllThemes();

  console.log('\nGenerating Zed themes...');
  buildThemeFamily(resolvedThemes);
  writeExtension();
}
