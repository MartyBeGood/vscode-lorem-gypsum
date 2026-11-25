import { describe, test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { writeExtension } from '../../src/vscode/generate-themes.js';
import { repoRoot, vscodeDistDir } from '../../src/constants.js';

const themes = [{ label: 'Lorem Gypsum Dark+', uiTheme: 'vs-dark', path: './themes/dark_plus.json' }];
const rootPkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf-8'));

describe('writeExtension', () => {
  let manifest;

  before(() => {
    writeExtension(themes);
    manifest = JSON.parse(fs.readFileSync(path.join(vscodeDistDir, 'package.json'), 'utf-8'));
  });

  test('writes the theme list into the dist manifest', () => {
    assert.deepEqual(manifest.contributes, { themes });
  });

  test('keeps the extension metadata from the root package.json', () => {
    for (const key of ['name', 'displayName', 'publisher', 'version', 'engines', 'icon', 'license']) {
      assert.deepEqual(manifest[key], rootPkg[key], key);
    }
  });

  test('drops fields that only matter for developing this repo', () => {
    for (const key of ['scripts', 'devDependencies', 'type']) {
      assert.ok(!(key in manifest), key);
    }
  });

  test('copies the files vsce packages next to the manifest', () => {
    for (const file of ['README.md', 'CHANGELOG.md', 'LICENSE.txt', rootPkg.icon]) {
      assert.ok(fs.existsSync(path.join(vscodeDistDir, file)), file);
    }
  });
});
