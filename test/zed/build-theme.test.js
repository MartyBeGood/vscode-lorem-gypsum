import { describe, test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildTheme, normalizeHex } from '../../src/zed/build-theme.js';
import { buildThemeFamily, writeExtension, zedThemePath } from '../../src/zed/generate-themes.js';
import { resolveAllThemes, extractPaletteForTheme } from '../../src/extract-colors.js';
import { themeFiles, themeMetadata, repoRoot, zedDistDir } from '../../src/constants.js';

const resolvedThemes = resolveAllThemes();
const hexColor = /^#[0-9A-F]{6}([0-9A-F]{2})?$/;

describe('normalizeHex', () => {
  test('expands #RGB and #RGBA', () => {
    assert.equal(normalizeHex('#fff'), '#FFFFFF');
    assert.equal(normalizeHex('#ccc3'), '#CCCCCC33');
  });

  test('uppercases #RRGGBB and #RRGGBBAA', () => {
    assert.equal(normalizeHex('#0078d4'), '#0078D4');
    assert.equal(normalizeHex('#ffffffa0'), '#FFFFFFA0');
  });

  test('rejects anything else', () => {
    assert.throws(() => normalizeHex('red'));
    assert.throws(() => normalizeHex('#12345'));
  });
});

describe('buildTheme', () => {
  test('maps appearance from the VSCode uiTheme', () => {
    assert.equal(buildTheme('dark_modern.json', resolvedThemes).appearance, 'dark');
    assert.equal(buildTheme('light_modern.json', resolvedThemes).appearance, 'light');
    assert.equal(buildTheme('hc_black.json', resolvedThemes).appearance, 'dark');
    assert.equal(buildTheme('hc_light.json', resolvedThemes).appearance, 'light');
  });

  test('uses the VSCode display name', () => {
    assert.equal(buildTheme('dark_plus.json', resolvedThemes).name, themeMetadata['dark_plus.json'].displayName);
  });

  test('takes UI colors from the VSCode theme', () => {
    const { style } = buildTheme('dark_modern.json', resolvedThemes);
    const colors = resolvedThemes['dark_modern.json'].colors;
    assert.equal(style['editor.background'], normalizeHex(colors['editor.background']));
    assert.equal(style['status_bar.background'], normalizeHex(colors['statusBar.background']));
  });

  test('falls back to VSCode defaults for sparse themes', () => {
    // hc_light defines almost no colors upstream.
    const { style } = buildTheme('hc_light.json', resolvedThemes);
    assert.equal(style['editor.background'], '#FFFFFF');
    assert.equal(style['editor.foreground'], '#292929');
  });

  test('every UI color is a valid Zed hex color', () => {
    for (const filename of themeFiles) {
      const { style } = buildTheme(filename, resolvedThemes);
      for (const [key, value] of Object.entries(style)) {
        if (typeof value === 'string') assert.match(value, hexColor, `${filename}: ${key}`);
      }
      for (const [key, value] of Object.entries(style.players[0])) {
        assert.match(value, hexColor, `${filename}: players.${key}`);
      }
    }
  });

  test('syntax uses the Alabaster palette and plain text for the rest', () => {
    const { style } = buildTheme('dark_plus.json', resolvedThemes);
    const palette = extractPaletteForTheme('dark_plus.json', resolvedThemes);
    assert.equal(style.syntax.comment.color, normalizeHex(palette.comment));
    assert.equal(style.syntax.string.color, normalizeHex(palette.string));
    assert.equal(style.syntax.keyword.color, normalizeHex(palette.keyword));
    assert.equal(style.syntax['function.definition'].color, normalizeHex(palette.entityName));
    assert.equal(style.syntax.function.color, style['editor.foreground']);
    assert.equal(style.syntax.type.color, style['editor.foreground']);
  });

  test('every syntax style has a valid color', () => {
    for (const filename of themeFiles) {
      for (const [capture, highlight] of Object.entries(buildTheme(filename, resolvedThemes).style.syntax)) {
        assert.match(highlight.color, hexColor, `${filename}: ${capture}`);
      }
    }
  });

  test('high contrast selections are translucent', () => {
    const { style } = buildTheme('hc_black.json', resolvedThemes);
    assert.equal(style.players[0].selection.length, 9);
  });
});

describe('buildThemeFamily', () => {
  let family;

  before(() => {
    buildThemeFamily(resolvedThemes);
    family = JSON.parse(fs.readFileSync(zedThemePath, 'utf-8'));
  });

  test('writes one Zed theme per VSCode theme', () => {
    assert.equal(family.name, 'Lorem Gypsum');
    assert.deepEqual(
      family.themes.map((t) => t.name),
      themeFiles.map((f) => themeMetadata[f].displayName)
    );
  });
});

describe('writeExtension', () => {
  before(() => writeExtension());

  test('copies extension.toml into dist/zed', () => {
    assert.equal(
      fs.readFileSync(path.join(zedDistDir, 'extension.toml'), 'utf-8'),
      fs.readFileSync(path.join(repoRoot, 'src', 'zed', 'extension.toml'), 'utf-8')
    );
  });

  test('puts the license inside dist/zed, where the Zed registry looks for it', () => {
    assert.equal(
      fs.readFileSync(path.join(zedDistDir, 'LICENSE.txt'), 'utf-8'),
      fs.readFileSync(path.join(repoRoot, 'LICENSE.txt'), 'utf-8')
    );
  });
});
