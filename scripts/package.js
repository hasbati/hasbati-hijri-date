'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const manifestPath = path.join(root, 'package.json');
const original = fs.readFileSync(manifestPath, 'utf8');
const manifest = JSON.parse(original);

const targets = [
  {
    name: 'marketplace',
    readme: 'README-marketplace.md',
    description: manifest.description
  },
  {
    name: 'openvsx',
    readme: 'README-openvsx.md',
    description: 'Umm al-Qura Hijri date for Cursor, Windsurf and VSCodium: live date in the status bar, quick insert for code and AI prompts, and Gregorian/Hijri conversion. التقويم الهجري في محررك.'
  }
];

const vsce = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'vsce.cmd' : 'vsce');

try {
  for (const target of targets) {
    const outDir = path.join(root, 'dist', target.name);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(manifestPath, JSON.stringify({ ...manifest, description: target.description }, null, 2) + '\n');
    execFileSync(vsce, [
      'package',
      '--readme-path', target.readme,
      '--out', path.join(outDir, `${manifest.name}-${manifest.version}.vsix`)
    ], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  }
} finally {
  fs.writeFileSync(manifestPath, original);
}
