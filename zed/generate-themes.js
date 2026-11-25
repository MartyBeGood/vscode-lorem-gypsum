#!/usr/bin/env node
// Generate the Zed theme family (all variants in one file, as Zed extensions expect).
// Run fetch-upstream.js and extract-colors.js first, then:
// Usage: node zed/generate-themes.js  (or: npm run generate)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { themeFiles, repoRoot, zedThemesDir } from '../src/constants.js';
import { resolveAllThemes } from '../src/extract-colors.js';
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Loading upstream themes...');
  const resolvedThemes = resolveAllThemes();

  console.log('\nGenerating Zed themes...');
  buildThemeFamily(resolvedThemes);
}
