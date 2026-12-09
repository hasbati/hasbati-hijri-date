# Hasbati Hijri Date for Cursor, Windsurf and VSCodium

Your AI editor knows a lot, but it still can't tell you today's Hijri date without a web search. This extension can: it reads the official **Umm al-Qura** calendar locally and keeps the date in your status bar, ready to drop into code, prompts, docs or commit messages.

It is open source (MIT), makes no network requests and collects no telemetry, so it fits the VSCodium way of working too. It also runs in Kiro, Google Antigravity, Gitpod and Eclipse Theia, or any editor that installs extensions from Open VSX.

<div dir="rtl">

## للي بيستخدموا Cursor أو Windsurf

لو بتكتب كود أو توثيق لمشروع عربي، التاريخ الهجري بقى في متناول إيدك جوه المحرر: تاريخ النهارده ظاهر تحت في شريط الحالة، وبضغطة واحدة تحطه في الملف أو في رسالة للذكاء الاصطناعي، ولو عندك تاريخ ميلادي في الكود تقدر تشوف مقابله الهجري بمجرد ما تقف عليه بالماوس.

</div>

## Three ways to use it

**Glance.** The status bar shows today's date, e.g. `28 جمادى الآخرة 1448 هـ`. Its tooltip adds the Gregorian date and how many days are left until Ramadan.

**Insert.** Click the date, or press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>H</kbd> (<kbd>⌘</kbd><kbd>⌥</kbd><kbd>⇧</kbd><kbd>H</kbd> on Mac), and pick one of these:

- `الثلاثاء، 28 جمادى الآخرة 1448 هـ`: the full Arabic date, for UI text and documents
- `28 جمادى الآخرة 1448 هـ`: without the weekday
- `1448-06-28`: for JSON, SQL and test fixtures
- `28/06/1448 هـ`: the way it is written on official forms
- `الثلاثاء، 28 جمادى الآخرة 1448 هـ — الموافق 8 ديسمبر 2026 م`: both calendars in one line
- `Tuesday, 28 Jumada II 1448 AH`: English, for international docs

Each line has a copy button, which is handy for pasting into a chat with your AI assistant.

**Convert.** Hover over any date in a file to read it in the other calendar. To rewrite it, select it or put the cursor on it and run **Hasbati: Convert Date** from the right-click menu. Add more cursors to convert many dates in one go.

The extension understands `2026-12-08`, `08/12/2026`, `2026.12.08` and `1448-06-28`, written with Latin, Arabic-Indic (٠١٢) or Persian (۰۱۲) digits.

## Make it yours

Search for "Hasbati" in the Settings editor. You can:

- show Arabic-Indic digits instead of Latin ones
- move the date by up to two days to follow your local moon sighting
- shorten the status bar to the day and month only, or switch it to numbers
- make a click on the status bar insert or copy the date right away, without the menu
- keep the original date when converting and append the result after it
- turn the hover preview off

## Install

In Cursor, Windsurf or VSCodium, open the Extensions view and search for **Hasbati Hijri Date**. From a terminal:

```bash
cursor --install-extension hasbati.hasbati-hijri-date
codium --install-extension hasbati.hasbati-hijri-date
```

## Source and support

The code, issue tracker and release files are on [GitHub](https://github.com/hasbati/hasbati-hijri-date). The calendar data comes from the Umm al-Qura tables in the ICU library inside your editor, and covers 1300–1600 AH.

For quick calculations in the browser, use the [Hijri date converter](https://hasbati.com/hijri-gregorian-converter/?utm_source=openvsx&utm_medium=listing&utm_campaign=hijri_date) or the [age calculator in Hijri and Gregorian](https://hasbati.com/age-calculator/?utm_source=openvsx&utm_medium=listing&utm_campaign=hijri_date) on Hasbati.com.
