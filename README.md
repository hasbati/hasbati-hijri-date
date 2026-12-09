# Hasbati Hijri Date — التاريخ الهجري

**Today's Hijri date (Umm al-Qura) in your status bar. Insert it in 6 formats. Convert Gregorian ⇄ Hijri by selecting or hovering over a date.**

Works in VS Code, Cursor, VSCodium, Windsurf, and in the browser on vscode.dev / github.dev. Fully offline, no tracking, zero dependencies.

**Install:** [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=hasbati.hasbati-hijri-date) · [Open VSX](https://open-vsx.org/extension/hasbati/hasbati-hijri-date) (Cursor, VSCodium, Windsurf) · or download the `.vsix` from [Releases](https://github.com/hasbati/hasbati-hijri-date/releases)


<div dir="rtl">

## بالعربي

إضافة **حاسبتي للتاريخ الهجري** تعرض تاريخ اليوم الهجري حسب **تقويم أم القرى الرسمي** في شريط الحالة، وتتيح لك إدراجه بست صيغ مختلفة، وتحويل أي تاريخ من الميلادي إلى الهجري والعكس داخل المحرر مباشرة.

- **تاريخ اليوم في شريط الحالة**: يتحدث تلقائيًا عند منتصف الليل. عند المرور عليه يظهر التاريخ الميلادي المقابل وعدد الأيام المتبقية على رمضان.
- **إدراج بست صيغ**: اضغط على التاريخ في شريط الحالة أو `Ctrl+Alt+Shift+H` واختر الصيغة، مع معاينة مباشرة وزر نسخ لكل صيغة.
- **تحويل فوري**: حدّد تاريخًا (أو ضع المؤشر عليه) ← كليك يمين ← **تحويل التاريخ**. يدعم عدة مؤشرات في نفس الوقت.
- **مرّر الماوس على أي تاريخ** في ملفك ليظهر مقابله في التقويم الآخر.
- **يفهم الأرقام العربية والهندية والفارسية**: ‎`١٤٤٨/٠٦/٢٨` و`28/6/1448 هـ` و`2026-12-08`.
- **تعديل الرؤية المحلية**: عدّل التاريخ ±1 أو ±2 يوم ليطابق رؤية الهلال في بلدك.
- **واجهة عربية كاملة** عند تشغيل VS Code باللغة العربية.

وللتحويل على الويب: [محول التاريخ الهجري والميلادي من حاسبتي](https://hasbati.com/date-converter/?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=readme_ar).

</div>

## Features

### 📅 Live Hijri date in the status bar
Shows today's date, e.g. `28 جمادى الآخرة 1448 هـ`, and refreshes at local midnight. Hover over it to see the Gregorian date and a **Ramadan countdown**, with quick actions to insert or copy the date.

### ✍️ Insert in 6 formats, with live preview
Click the status bar date or press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>H</kbd> (<kbd>⌘</kbd><kbd>⌥</kbd><kbd>⇧</kbd><kbd>H</kbd> on Mac):

| Format | Example |
|---|---|
| Full (Arabic) | الثلاثاء، 28 جمادى الآخرة 1448 هـ |
| Day month year | 28 جمادى الآخرة 1448 هـ |
| Numeric | 1448-06-28 |
| DD/MM/YYYY | 28/06/1448 هـ |
| Hijri with Gregorian | الثلاثاء، 28 جمادى الآخرة 1448 هـ — الموافق 8 ديسمبر 2026 م |
| English | Tuesday, 28 Jumada II 1448 AH |

Each format has a copy button. When no editor is open, the date is copied to the clipboard.

### 🔄 Convert Gregorian ⇄ Hijri in place
Select a date, or just put the cursor on it, then right-click → **Hasbati: Convert Date**. Works with multiple cursors.

```
2026-12-08   →  1448-06-28 (الثلاثاء، 28 جمادى الآخرة 1448 هـ)
1448-06-28   →  2026-12-08 (الثلاثاء، 8 ديسمبر 2026 م)
```

Accepted input: `YYYY-MM-DD` or `DD-MM-YYYY` with `-`, `/` or `.` as the separator, in Latin, Arabic-Indic (٠-٩) or Persian (۰-۹) digits, with an optional `هـ` / `م` / `AH` suffix. Invalid dates such as `2026-02-30` are rejected instead of silently rolling over.

### 🖱️ Hover to convert
Hover over any date in any file to see it in the other calendar, without changing your text.

### 🌙 Local moon-sighting offset
Umm al-Qura is Saudi Arabia's official calendar. If your country's date differs, set `hasbatiHijri.dayOffset` to `-1`, `+1`, and so on.

## Commands

| Command | Default shortcut |
|---|---|
| Hasbati: Insert Hijri Date… | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>H</kbd> |
| Hasbati: Insert Today's Hijri Date | — |
| Hasbati: Insert Today's Hijri Date (YYYY-MM-DD) | — |
| Hasbati: Copy Today's Hijri Date | — |
| Hasbati: Convert Date (Gregorian ⇄ Hijri) | Editor right-click menu |
| Hasbati: Open Hijri ⇄ Gregorian Date Converter (Hasbati.com) | — |

## Settings

| Setting | Default | Description |
|---|---|---|
| `hasbatiHijri.digits` | `latin` | `latin` (28) or `arabic` (٢٨) digits in Arabic text |
| `hasbatiHijri.defaultFormat` | `hijriFull` | Format for *Insert/Copy Today's Hijri Date* |
| `hasbatiHijri.dayOffset` | `0` | Local sighting adjustment, −2…+2 days |
| `hasbatiHijri.statusBar.enabled` | `true` | Show the date in the status bar |
| `hasbatiHijri.statusBar.format` | `dayMonthYear` | `dayMonthYear`, `full`, `dayMonth`, `numeric` |
| `hasbatiHijri.statusBar.clickAction` | `menu` | `menu`, `insert` or `copy` |
| `hasbatiHijri.statusBar.ramadanCountdown` | `true` | Ramadan countdown in the tooltip |
| `hasbatiHijri.convert.format` | `numericWithText` | `numericWithText`, `numeric` or `text` |
| `hasbatiHijri.convert.mode` | `replace` | `replace`, or `append` to keep the original date |
| `hasbatiHijri.hover.enabled` | `true` | Show conversions on hover |

## Accuracy

Dates come from the official **Umm al-Qura** tables built into your editor's ICU engine, the same data used by operating systems and browsers. Conversions cover **1300–1600 AH (≈ 1882–2174 CE)**, and every day in that range is verified by round-trip tests.

## More date tools

Free online tools on **Hasbati.com — حاسبتي**:

- [Hijri ⇄ Gregorian date converter — محول التاريخ الهجري والميلادي](https://hasbati.com/date-converter/?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=readme)
- [Hijri to Gregorian — تحويل التاريخ من هجري إلى ميلادي](https://hasbati.com/hijri-gregorian-converter/?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=readme)
- [Gregorian to Hijri — تحويل التاريخ من ميلادي إلى هجري](https://hasbati.com/gregorian-hijri-converter/?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=readme)
- [Age calculator — حساب العمر بالهجري والميلادي](https://hasbati.com/age-calculator/?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=readme)
- [Difference between two dates — حساب الفرق بين تاريخين](https://hasbati.com/difference-between-two-date/?utm_source=vscode&utm_medium=extension&utm_campaign=hijri_date&utm_content=readme)

## License

[MIT](LICENSE) © Hasbati.com
