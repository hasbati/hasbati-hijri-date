'use strict';

const vscode = require('vscode');

const SITE_BASE = 'https://hasbati.com';
const PAGES = {
  converter: '/date-converter/',
  hijriToGregorian: '/hijri-gregorian-converter/',
  gregorianToHijri: '/gregorian-hijri-converter/',
  age: '/age-calculator/',
  difference: '/difference-between-two-date/'
};
const DAY_MS = 86400000;
const CONFIG_NS = 'hasbatiHijri';

const HIJRI_MIN_YEAR = 1300;
const HIJRI_MAX_YEAR = 1600;
const GREGORIAN_MIN_YEAR = 1700;
const GREGORIAN_MAX_YEAR = 2400;

const HIJRI_EPOCH_MS = Date.UTC(622, 6, 19);

const DATE_IN_TEXT = /[0-9٠-٩۰-۹]{1,4}[-/.][0-9٠-٩۰-۹]{1,2}[-/.][0-9٠-٩۰-۹]{1,4}/;

const FORMAT_IDS = ['hijriFull', 'hijriLong', 'hijriNumeric', 'hijriSlash', 'hijriWithGregorian', 'hijriEnglish'];

const MESSAGES = {
  en: {
    noEditor: 'Open a file to use this command.',
    copied: 'Copied: {0}',
    copiedNoEditor: 'No editable file is open — copied to clipboard: {0}',
    format: 'Select a date such as 2026-12-08, 08/12/2026 or 1448-06-28.',
    noDate: 'No date found at the cursor. Select a date such as 2026-12-08 or 1448-06-28.',
    invalidGregorian: 'This Gregorian date does not exist.',
    invalidHijri: 'This Hijri date does not exist in the Umm al-Qura calendar.',
    range: 'Supported years: Gregorian {0}–{1}, Hijri {2}–{3}.',
    partial: 'Converted {0} date(s); skipped {1} selection(s) that are not valid dates.',
    menuTitle: "Today's Hijri date (Umm al-Qura)",
    menuPlaceholder: 'Pick a format to insert it — or click the copy icon',
    copy: 'Copy',
    insert: 'Insert',
    converterLink: 'Hijri ⇄ Gregorian date converter',
    toHijriLink: 'Convert Gregorian to Hijri',
    toGregorianLink: 'Convert Hijri to Gregorian',
    ageLink: 'Age calculator (Hijri & Gregorian)',
    differenceLink: 'Difference between two dates',
    settings: 'Settings',
    gregorian: 'Gregorian',
    hijri: 'Hijri (Umm al-Qura)',
    adjusted: 'Adjusted by {0} day(s) in settings',
    ramadanIn: '{0} until Ramadan {1} AH',
    ramadanNow: 'Ramadan Mubarak — day {0} of Ramadan',
    welcome: 'Hasbati Hijri Date is ready. Click the date in the status bar or press Ctrl+Alt+Shift+H (⌘⌥⇧H on Mac) to insert it.',
    tryIt: 'Try it',
    visitSite: 'Hasbati.com',
    hijriFull: 'Hijri — full (Arabic)',
    hijriLong: 'Hijri — day month year',
    hijriNumeric: 'Hijri — YYYY-MM-DD',
    hijriSlash: 'Hijri — DD/MM/YYYY',
    hijriWithGregorian: 'Hijri with Gregorian',
    hijriEnglish: 'Hijri — English'
  },
  ar: {
    noEditor: 'افتح ملفًا لاستخدام هذا الأمر.',
    copied: 'تم النسخ: {0}',
    copiedNoEditor: 'لا يوجد ملف قابل للتعديل — تم النسخ إلى الحافظة: {0}',
    format: 'حدّد تاريخًا مثل 2026-12-08 أو 08/12/2026 أو 1448-06-28.',
    noDate: 'لا يوجد تاريخ عند المؤشر. حدّد تاريخًا مثل 2026-12-08 أو 1448-06-28.',
    invalidGregorian: 'هذا التاريخ الميلادي غير موجود.',
    invalidHijri: 'هذا التاريخ الهجري غير موجود في تقويم أم القرى.',
    range: 'السنوات المدعومة: الميلادي {0}–{1}، الهجري {2}–{3}.',
    partial: 'تم تحويل {0} تاريخ، وتم تخطي {1} تحديد لا يحتوي على تاريخ صالح.',
    menuTitle: 'تاريخ اليوم الهجري (أم القرى)',
    menuPlaceholder: 'اختر الصيغة لإدراجها — أو اضغط أيقونة النسخ',
    copy: 'نسخ',
    insert: 'إدراج',
    converterLink: 'محول التاريخ الهجري والميلادي',
    toHijriLink: 'تحويل التاريخ من ميلادي إلى هجري',
    toGregorianLink: 'تحويل التاريخ من هجري إلى ميلادي',
    ageLink: 'حساب العمر بالهجري والميلادي',
    differenceLink: 'حساب الفرق بين تاريخين',
    settings: 'الإعدادات',
    gregorian: 'الميلادي',
    hijri: 'الهجري (أم القرى)',
    adjusted: 'معدّل بمقدار {0} يوم من الإعدادات',
    ramadanIn: 'باقي {0} على رمضان {1} هـ',
    ramadanNow: 'رمضان كريم — اليوم {0} من رمضان',
    welcome: 'إضافة حاسبتي للتاريخ الهجري جاهزة. اضغط على التاريخ في شريط الحالة أو Ctrl+Alt+Shift+H (⌘⌥⇧H على ماك) لإدراجه.',
    tryIt: 'جرّبها',
    visitSite: 'حاسبتي',
    hijriFull: 'هجري — كامل باليوم',
    hijriLong: 'هجري — يوم شهر سنة',
    hijriNumeric: 'هجري — YYYY-MM-DD',
    hijriSlash: 'هجري — يوم/شهر/سنة',
    hijriWithGregorian: 'هجري مع الميلادي',
    hijriEnglish: 'هجري — بالإنجليزية'
  }
};

function isArabicUI() {
  return String(vscode.env.language || 'en').toLowerCase().startsWith('ar');
}

function t(key, ...args) {
  const table = isArabicUI() ? MESSAGES.ar : MESSAGES.en;
  const template = table[key] || MESSAGES.en[key] || key;
  return template.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)]));
}

function pluralDays(n) {
  if (!isArabicUI()) return `${n} ${n === 1 ? 'day' : 'days'}`;
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يومًا`;
}

function getSettings() {
  const c = vscode.workspace.getConfiguration(CONFIG_NS);
  const offset = Math.trunc(Number(c.get('dayOffset', 0)) || 0);
  return {
    digits: c.get('digits', 'latin') === 'arabic' ? 'arabic' : 'latin',
    dayOffset: Math.max(-2, Math.min(2, offset)),
    defaultFormat: FORMAT_IDS.includes(c.get('defaultFormat')) ? c.get('defaultFormat') : 'hijriFull',
    statusBarEnabled: c.get('statusBar.enabled', true),
    statusBarFormat: c.get('statusBar.format', 'dayMonthYear'),
    statusBarClick: c.get('statusBar.clickAction', 'menu'),
    ramadanCountdown: c.get('statusBar.ramadanCountdown', true),
    convertFormat: c.get('convert.format', 'numericWithText'),
    convertMode: c.get('convert.mode', 'replace'),
    hoverEnabled: c.get('hover.enabled', true)
  };
}

const formatterCache = new Map();

function formatter(locale, options) {
  const key = locale + '|' + JSON.stringify(options);
  let f = formatterCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, Object.assign({ timeZone: 'UTC' }, options));
    formatterCache.set(key, f);
  }
  return f;
}

function arabicLocale(calendar, digits) {
  return `ar-SA-u-ca-${calendar}-nu-${digits === 'arabic' ? 'arab' : 'latn'}`;
}

function todayUTC(offsetDays = 0, now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) + offsetDays * DAY_MS);
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

function hijriParts(date) {
  const parts = formatter('en-US-u-ca-islamic-umalqura-nu-latn', {
    year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(date);
  const get = type => parseInt(parts.find(p => p.type === type).value, 10);
  return { year: get('year'), month: get('month'), day: get('day') };
}

function hijriOrdinal(y, m, d) {
  return Math.floor((y - 1) * 354.36667 + (m - 1) * 29.530589) + d - 1;
}

function compareHijri(a, b) {
  return (a.year - b.year) || (a.month - b.month) || (a.day - b.day);
}

const hijriToGregorianCache = new Map();

function hijriToGregorian(hy, hm, hd) {
  if (![hy, hm, hd].every(Number.isInteger)) return null;
  if (hy < HIJRI_MIN_YEAR || hy > HIJRI_MAX_YEAR || hm < 1 || hm > 12 || hd < 1 || hd > 30) return null;

  const key = `${hy}-${hm}-${hd}`;
  if (hijriToGregorianCache.has(key)) return hijriToGregorianCache.get(key);

  const target = { year: hy, month: hm, day: hd };
  const targetOrdinal = hijriOrdinal(hy, hm, hd);
  let current = new Date(HIJRI_EPOCH_MS + targetOrdinal * DAY_MS);
  const visited = new Set();
  let result = null;

  for (let i = 0; i < 40; i++) {
    const p = hijriParts(current);
    const cmp = compareHijri(target, p);
    if (cmp === 0) { result = current; break; }
    if (visited.has(current.getTime())) break;
    visited.add(current.getTime());
    let step = targetOrdinal - hijriOrdinal(p.year, p.month, p.day);
    if (step === 0 || Math.sign(step) !== Math.sign(cmp)) step = Math.sign(cmp);
    current = addDays(current, step);
  }

  hijriToGregorianCache.set(key, result);
  return result;
}

const pad2 = n => String(n).padStart(2, '0');

function toArabicDigits(s) {
  return s.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
}

function hijriText(date, digits, withWeekday) {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  if (withWeekday) options.weekday = 'long';
  return formatter(arabicLocale('islamic-umalqura', digits), options).format(date);
}

function gregorianText(date, digits, withWeekday) {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  if (withWeekday) options.weekday = 'long';
  return formatter(arabicLocale('gregory', digits), options).format(date) + ' م';
}

function hijriNumeric(date) {
  const p = hijriParts(date);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

function gregorianNumeric(date) {
  return date.toISOString().slice(0, 10);
}

function formatDate(id, hijriDate, gregDate, digits) {
  switch (id) {
    case 'hijriFull':
      return hijriText(hijriDate, digits, true);
    case 'hijriLong':
      return hijriText(hijriDate, digits, false);
    case 'hijriNumeric':
      return hijriNumeric(hijriDate);
    case 'hijriSlash': {
      const p = hijriParts(hijriDate);
      const s = `${pad2(p.day)}/${pad2(p.month)}/${p.year} هـ`;
      return digits === 'arabic' ? toArabicDigits(s) : s;
    }
    case 'hijriWithGregorian':
      return `${hijriText(hijriDate, digits, true)} — الموافق ${gregorianText(gregDate, digits, false)}`;
    case 'hijriEnglish':
      return formatter('en-GB-u-ca-islamic-umalqura-nu-latn', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      }).format(hijriDate);
    default:
      return hijriText(hijriDate, digits, true);
  }
}

function todayText(id, settings) {
  return formatDate(id, todayUTC(settings.dayOffset), todayUTC(0), settings.digits);
}

function siteUrl(page, content) {
  return `${SITE_BASE}${PAGES[page] || PAGES.converter}?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=${encodeURIComponent(content)}`;
}

function normalizeDigits(s) {
  return s
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06F0));
}

function parseDateString(raw) {
  let s = normalizeDigits(String(raw).trim())
    .replace(/^[(\[]|[)\]]$/g, '')
    .replace(/\s*(هـ|ه|م|AH|A\.H\.|CE|AD)\.?$/i, '')
    .trim();

  let y, m, d;
  let match = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (match) {
    [y, m, d] = [match[1], match[2], match[3]].map(Number);
  } else if ((match = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) {
    [d, m, y] = [match[1], match[2], match[3]].map(Number);
  } else {
    return null;
  }

  if (y >= GREGORIAN_MIN_YEAR && y <= GREGORIAN_MAX_YEAR) {
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
      return { error: 'invalidGregorian' };
    }
    return { calendar: 'gregorian', date };
  }

  if (y >= HIJRI_MIN_YEAR && y <= HIJRI_MAX_YEAR) {
    const date = hijriToGregorian(y, m, d);
    return date ? { calendar: 'hijri', date } : { error: 'invalidHijri' };
  }

  return { error: 'range' };
}

function conversionText(parsed, original, settings) {
  const { date, calendar } = parsed;
  const toHijri = calendar === 'gregorian';
  const numeric = toHijri ? hijriNumeric(date) : gregorianNumeric(date);
  const text = toHijri ? hijriText(date, settings.digits, true) : gregorianText(date, settings.digits, true);

  let converted;
  switch (settings.convertFormat) {
    case 'numeric': converted = numeric; break;
    case 'text': converted = text; break;
    default: converted = `${numeric} (${text})`;
  }
  return settings.convertMode === 'append' ? `${original.trim()} = ${converted}` : converted;
}

function errorMessage(code) {
  if (code === 'range') return t('range', GREGORIAN_MIN_YEAR, GREGORIAN_MAX_YEAR, HIJRI_MIN_YEAR, HIJRI_MAX_YEAR);
  return t(code || 'format');
}

async function copyText(text) {
  await vscode.env.clipboard.writeText(text);
  vscode.window.setStatusBarMessage(`$(check) ${t('copied', text)}`, 3000);
}

async function insertText(text) {
  const editor = vscode.window.activeTextEditor;
  if (editor) {
    const ok = await editor.edit(eb => {
      for (const selection of editor.selections) eb.replace(selection, text);
    });
    if (ok) return;
  }
  await vscode.env.clipboard.writeText(text);
  vscode.window.showInformationMessage(t('copiedNoEditor', text));
}

async function showInsertMenu() {
  const settings = getSettings();
  const qp = vscode.window.createQuickPick();
  const copyButton = { iconPath: new vscode.ThemeIcon('copy'), tooltip: t('copy') };

  const formatItems = FORMAT_IDS.map(id => ({
    id,
    label: todayText(id, settings),
    description: t(id),
    buttons: [copyButton]
  }));
  const extraItems = [
    { label: '', kind: vscode.QuickPickItemKind.Separator },
    { id: 'converter', site: true, label: `$(globe) ${t('converterLink')}`, description: 'hasbati.com' },
    { id: 'age', site: true, label: `$(person) ${t('ageLink')}`, description: 'hasbati.com' },
    { id: 'difference', site: true, label: `$(calendar) ${t('differenceLink')}`, description: 'hasbati.com' },
    { id: 'settings', label: `$(gear) ${t('settings')}` }
  ];

  qp.title = t('menuTitle');
  qp.placeholder = t('menuPlaceholder');
  qp.matchOnDescription = true;
  qp.items = formatItems.concat(extraItems);
  qp.activeItems = formatItems.filter(i => i.id === settings.defaultFormat);

  qp.onDidTriggerItemButton(async e => {
    qp.hide();
    await copyText(e.item.label);
  });

  qp.onDidAccept(async () => {
    const item = qp.selectedItems[0] || qp.activeItems[0];
    qp.hide();
    if (!item) return;
    if (item.site) return openWebsite(item.id, 'menu');
    if (item.id === 'settings') return vscode.commands.executeCommand('workbench.action.openSettings', `@ext:hasbati.hasbati-hijri-date`);
    await insertText(item.label);
  });

  qp.onDidHide(() => qp.dispose());
  qp.show();
}

async function convertSelection() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage(t('noEditor'));
    return;
  }

  const settings = getSettings();
  const doc = editor.document;
  const edits = [];
  const seen = new Set();
  let skipped = 0;
  let lastError = 'format';

  for (const selection of editor.selections) {
    let range = selection;
    if (selection.isEmpty) {
      range = doc.getWordRangeAtPosition(selection.active, DATE_IN_TEXT);
      if (!range) { skipped++; lastError = 'noDate'; continue; }
    }
    const key = `${range.start.line}:${range.start.character}-${range.end.line}:${range.end.character}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const original = doc.getText(range);
    const parsed = parseDateString(original);
    if (!parsed || parsed.error) {
      skipped++;
      lastError = parsed ? parsed.error : 'format';
      continue;
    }
    edits.push({ range, text: conversionText(parsed, original, settings) });
  }

  if (edits.length) {
    await editor.edit(eb => edits.forEach(e => eb.replace(e.range, e.text)));
  }
  if (!edits.length) {
    vscode.window.showWarningMessage(errorMessage(lastError));
  } else if (skipped) {
    vscode.window.showWarningMessage(t('partial', edits.length, skipped));
  }
}

function openWebsite(page = 'converter', source = 'command') {
  return vscode.env.openExternal(vscode.Uri.parse(siteUrl(page, source)));
}

function createHoverProvider() {
  return {
    provideHover(document, position) {
      const settings = getSettings();
      if (!settings.hoverEnabled) return null;
      const range = document.getWordRangeAtPosition(position, DATE_IN_TEXT);
      if (!range) return null;
      const parsed = parseDateString(document.getText(range));
      if (!parsed || parsed.error) return null;

      const { date, calendar } = parsed;
      const md = new vscode.MarkdownString(undefined, true);
      const hijriLine = `**${t('hijri')}:** ${hijriNumeric(date)} — ${hijriText(date, settings.digits, true)}`;
      const gregLine = `**${t('gregorian')}:** ${gregorianNumeric(date)} — ${gregorianText(date, settings.digits, true)}`;
      md.appendMarkdown(`$(calendar) ${calendar === 'gregorian' ? hijriLine : gregLine}\n\n`);
      md.appendMarkdown(`${calendar === 'gregorian' ? gregLine : hijriLine}\n\n`);
      const link = calendar === 'gregorian'
        ? `[${t('toHijriLink')}](${siteUrl('gregorianToHijri', 'hover')})`
        : `[${t('toGregorianLink')}](${siteUrl('hijriToGregorian', 'hover')})`;
      md.appendMarkdown(`$(globe) ${link}`);
      return new vscode.Hover(md, range);
    }
  };
}

function statusBarText(settings, hijriDay) {
  switch (settings.statusBarFormat) {
    case 'full': return hijriText(hijriDay, settings.digits, true);
    case 'dayMonth': return formatter(arabicLocale('islamic-umalqura', settings.digits), { day: 'numeric', month: 'long' }).format(hijriDay);
    case 'numeric': return hijriNumeric(hijriDay);
    default: return hijriText(hijriDay, settings.digits, false);
  }
}

function ramadanLine(settings, hijriDay, gregDay) {
  const p = hijriParts(hijriDay);
  if (p.month === 9) return `🌙 ${t('ramadanNow', settings.digits === 'arabic' ? toArabicDigits(String(p.day)) : p.day)}`;
  const year = p.month < 9 ? p.year : p.year + 1;
  const start = hijriToGregorian(year, 9, 1);
  if (!start) return '';

  const days = Math.round((start.getTime() - settings.dayOffset * DAY_MS - gregDay.getTime()) / DAY_MS);
  return days > 0 ? `🌙 ${t('ramadanIn', pluralDays(days), year)}` : '';
}

function createStatusBar(context) {
  const item = vscode.window.createStatusBarItem('hasbatiHijri.status', vscode.StatusBarAlignment.Right, 100);
  item.name = 'Hasbati Hijri Date';

  let midnightTimer;

  const render = () => {
    const settings = getSettings();
    if (!settings.statusBarEnabled) { item.hide(); return; }

    const hijriDay = todayUTC(settings.dayOffset);
    const gregDay = todayUTC(0);
    const text = statusBarText(settings, hijriDay);

    item.text = `$(calendar) ${text}`;
    item.accessibilityInformation = { label: `${t('hijri')}: ${hijriText(hijriDay, settings.digits, true)}` };
    item.command = {
      menu: 'hasbatiHijri.insertMenu',
      insert: 'hasbatiHijri.insertToday',
      copy: 'hasbatiHijri.copyToday'
    }[settings.statusBarClick] || 'hasbatiHijri.insertMenu';

    const md = new vscode.MarkdownString(undefined, true);
    md.isTrusted = true;
    md.appendMarkdown(`#### $(calendar) ${hijriText(hijriDay, settings.digits, true)}\n\n`);
    md.appendMarkdown(`${t('gregorian')}: ${gregorianText(gregDay, settings.digits, true)}\n\n`);
    if (settings.dayOffset) md.appendMarkdown(`_${t('adjusted', settings.dayOffset > 0 ? '+' + settings.dayOffset : settings.dayOffset)}_\n\n`);
    if (settings.ramadanCountdown) {
      const line = ramadanLine(settings, hijriDay, gregDay);
      if (line) md.appendMarkdown(`${line}\n\n`);
    }
    md.appendMarkdown('---\n\n');
    md.appendMarkdown(`[$(insert) ${t('insert')}](command:hasbatiHijri.insertMenu) · `);
    md.appendMarkdown(`[$(copy) ${t('copy')}](command:hasbatiHijri.copyToday) · `);
    md.appendMarkdown(`[$(globe) ${t('converterLink')}](${siteUrl('converter', 'statusbar')})`);
    item.tooltip = md;
    item.show();
  };

  const scheduleMidnight = () => {
    clearTimeout(midnightTimer);
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    midnightTimer = setTimeout(() => { render(); scheduleMidnight(); }, next.getTime() - now.getTime());
  };

  const hourly = setInterval(render, 60 * 60 * 1000);

  render();
  scheduleMidnight();

  context.subscriptions.push(
    item,
    { dispose: () => { clearTimeout(midnightTimer); clearInterval(hourly); } },
    vscode.window.onDidChangeWindowState(state => { if (state.focused) render(); }),
    vscode.workspace.onDidChangeConfiguration(e => { if (e.affectsConfiguration(CONFIG_NS)) render(); })
  );
}

async function showWelcomeOnce(context) {
  const key = 'hasbatiHijri.welcomeShown';
  if (context.globalState.get(key)) return;
  await context.globalState.update(key, true);
  const choice = await vscode.window.showInformationMessage(t('welcome'), t('tryIt'), t('visitSite'));
  if (choice === t('tryIt')) vscode.commands.executeCommand('hasbatiHijri.insertMenu');
  else if (choice === t('visitSite')) openWebsite('converter', 'welcome');
}

function activate(context) {
  createStatusBar(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('hasbatiHijri.insertMenu', showInsertMenu),
    vscode.commands.registerCommand('hasbatiHijri.insertToday', () => {
      const s = getSettings();
      return insertText(todayText(s.defaultFormat, s));
    }),
    vscode.commands.registerCommand('hasbatiHijri.insertNumeric', () => insertText(todayText('hijriNumeric', getSettings()))),
    vscode.commands.registerCommand('hasbatiHijri.copyToday', () => {
      const s = getSettings();
      return copyText(todayText(s.defaultFormat, s));
    }),
    vscode.commands.registerCommand('hasbatiHijri.convertSelection', convertSelection),
    vscode.commands.registerCommand('hasbatiHijri.openWebsite', () => openWebsite('converter', 'command')),
    vscode.languages.registerHoverProvider('*', createHoverProvider())
  );

  showWelcomeOnce(context);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,

  _internal: { siteUrl, hijriToGregorian, hijriParts, hijriNumeric, parseDateString, formatDate, conversionText, todayUTC, ramadanLine, pluralDays }
};
