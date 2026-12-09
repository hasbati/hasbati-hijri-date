'use strict';

const Module = require('module');
const assert = require('assert');
const path = require('path');

const registered = {};
let config = {};
const vscodeMock = {
  env: { language: 'ar', clipboard: { writeText: async () => {} }, openExternal: async () => true },
  workspace: {
    getConfiguration: () => ({ get: (k, def) => (k in config ? config[k] : def) }),
    onDidChangeConfiguration: () => ({ dispose() {} })
  },
  window: {
    activeTextEditor: undefined,
    createStatusBarItem: () => ({ show() {}, hide() {}, dispose() {} }),
    onDidChangeWindowState: () => ({ dispose() {} }),
    showInformationMessage: async () => undefined,
    showWarningMessage: async () => undefined,
    setStatusBarMessage: () => ({ dispose() {} })
  },
  commands: { registerCommand: (id, fn) => { registered[id] = fn; return { dispose() {} }; }, executeCommand: async () => {} },
  languages: { registerHoverProvider: () => ({ dispose() {} }) },
  StatusBarAlignment: { Left: 1, Right: 2 },
  QuickPickItemKind: { Separator: -1 },
  ThemeIcon: class { constructor(id) { this.id = id; } },
  MarkdownString: class { constructor() { this.value = ''; } appendMarkdown(s) { this.value += s; return this; } },
  Hover: class { constructor(c, r) { this.contents = c; this.range = r; } },
  Uri: { parse: s => s }
};
const origLoad = Module._load;
Module._load = function (request, ...rest) {
  if (request === 'vscode') return vscodeMock;
  return origLoad.call(this, request, ...rest);
};

const ext = require(path.join(__dirname, '..', 'extension.js'));
const { siteUrl, hijriToGregorian, hijriParts, parseDateString, formatDate, conversionText, ramadanLine, pluralDays } = ext._internal;
const DAY = 86400000;
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ✓ ' + name); };

console.log('Hasbati Hijri Date — tests');

test('known dates', () => {
  assert.deepStrictEqual(hijriParts(new Date(Date.UTC(2026, 11, 8))), { year: 1448, month: 6, day: 28 });
  assert.strictEqual(hijriToGregorian(1448, 6, 28).toISOString().slice(0, 10), '2026-12-08');
  assert.strictEqual(hijriToGregorian(1300, 1, 1) instanceof Date, true);
});

test('exhaustive round trip over the whole Umm al-Qura range (1300–1600 AH)', () => {
  const start = hijriToGregorian(1300, 1, 1).getTime();
  const end = hijriToGregorian(1600, 12, 29).getTime();
  let n = 0;
  for (let ms = start; ms <= end; ms += DAY) {
    const p = hijriParts(new Date(ms));
    const back = hijriToGregorian(p.year, p.month, p.day);
    if (!back || back.getTime() !== ms) throw new Error(`round trip failed at ${new Date(ms).toISOString()} → ${JSON.stringify(p)}`);
    n++;
  }
  console.log(`    (${n.toLocaleString('en')} days checked)`);
});

test('every month has 29 or 30 days; non-existent day 30 → null', () => {
  for (let y = 1300; y <= 1600; y++) {
    for (let m = 1; m <= 12; m++) {
      const d29 = hijriToGregorian(y, m, 29);
      const d30 = hijriToGregorian(y, m, 30);
      assert.ok(d29, `${y}-${m}-29 must exist`);
      if (d30) assert.strictEqual(d30.getTime() - d29.getTime(), DAY);
      else assert.deepStrictEqual(hijriParts(new Date(d29.getTime() + DAY)), m === 12 ? { year: y + 1, month: 1, day: 1 } : { year: y, month: m + 1, day: 1 });
    }
  }
});

test('parsing: formats, digit scripts, suffixes, validation', () => {
  const iso = r => r.date.toISOString().slice(0, 10);
  assert.strictEqual(parseDateString('2026-12-08').calendar, 'gregorian');
  assert.strictEqual(iso(parseDateString('08/12/2026')), '2026-12-08');
  assert.strictEqual(iso(parseDateString('2026.12.8')), '2026-12-08');
  assert.strictEqual(iso(parseDateString('١٤٤٨-٠٦-٢٨ هـ')), '2026-12-08');
  assert.strictEqual(iso(parseDateString('28/6/1448')), '2026-12-08');
  assert.strictEqual(iso(parseDateString('۱۴۴۸/۰۶/۲۸')), '2026-12-08');
  assert.strictEqual(parseDateString('2026-02-30').error, 'invalidGregorian');
  assert.strictEqual(parseDateString('1448-13-01').error, 'invalidHijri');
  assert.strictEqual(parseDateString('1650-01-01').error, 'range');
  assert.strictEqual(parseDateString('1.2.3'), null);
  assert.strictEqual(parseDateString('hello'), null);
});

test('formats', () => {
  const d = new Date(Date.UTC(2026, 11, 8));
  const out = id => formatDate(id, d, d, 'latin');
  assert.strictEqual(out('hijriFull'), 'الثلاثاء، 28 جمادى الآخرة 1448 هـ');
  assert.strictEqual(out('hijriLong'), '28 جمادى الآخرة 1448 هـ');
  assert.strictEqual(out('hijriNumeric'), '1448-06-28');
  assert.strictEqual(out('hijriSlash'), '28/06/1448 هـ');
  assert.strictEqual(out('hijriWithGregorian'), 'الثلاثاء، 28 جمادى الآخرة 1448 هـ — الموافق 8 ديسمبر 2026 م');
  assert.strictEqual(out('hijriEnglish'), 'Tuesday, 28 Jumada II 1448 AH');
  assert.strictEqual(formatDate('hijriSlash', d, d, 'arabic'), '٢٨/٠٦/١٤٤٨ هـ');
  FORMATS_PRINT = ['hijriFull', 'hijriLong', 'hijriNumeric', 'hijriSlash', 'hijriWithGregorian', 'hijriEnglish'].map(out);
});

test('conversion output (format × mode)', () => {
  const g = parseDateString('2026-12-08');
  const h = parseDateString('1448-06-28');
  const s = (format, mode = 'replace') => ({ digits: 'latin', convertFormat: format, convertMode: mode });
  assert.strictEqual(conversionText(g, '2026-12-08', s('numeric')), '1448-06-28');
  assert.strictEqual(conversionText(g, '2026-12-08', s('numericWithText')), '1448-06-28 (الثلاثاء، 28 جمادى الآخرة 1448 هـ)');
  assert.strictEqual(conversionText(h, '1448-06-28', s('numericWithText')), '2026-12-08 (الثلاثاء، 8 ديسمبر 2026 م)');
  assert.strictEqual(conversionText(h, '1448-06-28', s('numeric', 'append')), '1448-06-28 = 2026-12-08');
});

test('Ramadan countdown & Arabic plurals', () => {
  const today = new Date(Date.UTC(2026, 11, 8));
  const line = ramadanLine({ digits: 'latin', dayOffset: 0 }, today, today);
  const r1448 = hijriToGregorian(1448, 9, 1);
  const days = Math.round((r1448 - today) / DAY);
  assert.ok(line.includes(String(days)) && line.includes('1448'), line);
  const inRamadan = hijriToGregorian(1448, 9, 5);
  assert.ok(ramadanLine({ digits: 'latin', dayOffset: 0 }, inRamadan, inRamadan).includes('5'));
  assert.deepStrictEqual([1, 2, 5, 11, 100].map(pluralDays), ['يوم واحد', 'يومان', '5 أيام', '11 يومًا', '100 يومًا']);
  console.log(`    ${line}  (1 Ramadan 1448 = ${r1448.toISOString().slice(0, 10)})`);
});

test('activate registers every command declared in package.json', () => {
  const ctx = { subscriptions: [], globalState: { get: () => true, update: async () => {} } };
  ext.activate(ctx);
  const pkg = require('../package.json');
  for (const c of pkg.contributes.commands) assert.ok(registered[c.command], `missing ${c.command}`);
  for (const k of pkg.contributes.keybindings) assert.ok(registered[k.command], `keybinding → ${k.command}`);
  ctx.subscriptions.forEach(s => s && s.dispose && s.dispose());
});

test('links open the matching Hasbati.com tool page', () => {
  assert.ok(siteUrl('converter', 'menu').startsWith('https://hasbati.com/date-converter/?utm_source=vscode'));
  assert.ok(siteUrl('gregorianToHijri', 'hover').startsWith('https://hasbati.com/gregorian-hijri-converter/?'));
  assert.ok(siteUrl('hijriToGregorian', 'hover').startsWith('https://hasbati.com/hijri-gregorian-converter/?'));
  assert.ok(siteUrl('age', 'menu').startsWith('https://hasbati.com/age-calculator/?'));
  assert.ok(siteUrl('difference', 'menu').startsWith('https://hasbati.com/difference-between-two-date/?'));
  assert.ok(siteUrl('unknown', 'x').startsWith('https://hasbati.com/date-converter/?'));
});

var FORMATS_PRINT;
console.log('\nSample output:\n  ' + FORMATS_PRINT.join('\n  '));
console.log(`\nAll ${passed} tests passed.`);
