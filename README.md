# hasbati-hijri-date

Source code of **Hasbati Hijri Date**, an editor extension that brings the Umm al-Qura Hijri calendar into VS Code and its forks. It is a single dependency-free JavaScript file that runs on desktop and in the browser.

| Where | Link |
|---|---|
| VS Code | [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=hasbati.hasbati-hijri-date) |
| Cursor, Windsurf, VSCodium | [Open VSX](https://open-vsx.org/extension/hasbati/hasbati-hijri-date) |
| JetBrains IDEs | [hasbati/hasbati-hijri-date-jetbrains](https://github.com/hasbati/hasbati-hijri-date-jetbrains) |
| Offline install | `.vsix` files under [Releases](https://github.com/hasbati/hasbati-hijri-date/releases) |

<div dir="rtl">

الكود المصدري لإضافة **حاسبتي للتاريخ الهجري**. الإضافة مفتوحة المصدر برخصة MIT، وأي حد يقدر يراجع طريقة الحساب أو يقترح تحسين أو يبلّغ عن مشكلة من تبويب Issues.

</div>

## What it does

- Shows today's Umm al-Qura date in the status bar and refreshes at local midnight
- Inserts the date in six formats from a quick pick with live previews
- Converts selected dates, or the date under each cursor, between Gregorian and Hijri
- Shows the converted date on hover
- Supports an optional ±2-day moon-sighting offset, Arabic-Indic digits, and an Arabic UI

## How the dates are computed

There is no hand-written calendar table. Every date goes through `Intl.DateTimeFormat` with the `islamic-umalqura` calendar, so the data is the ICU copy of the official Umm al-Qura tables (1300–1600 AH) that ships with Electron and with every modern browser.

ICU can only convert Gregorian to Hijri. The other direction is a short search: estimate the day from the mean month length, read the Hijri date back from ICU, and step toward the target until it matches. If the search starts revisiting days, the date does not exist, for example the 30th of a 29-day month.

The test suite runs that search for **every day from 1 Muharram 1300 to 29 Dhu al-Hijjah 1600**, 106,664 days in total, and checks that each one converts back to the same Gregorian day.

## Project layout

```
extension.js            all extension code
package.json            manifest: commands, settings, keybinding
package.nls*.json       English and Arabic UI strings
test/run-tests.js       tests with a mocked vscode module
scripts/package.js      builds one .vsix per registry
README-marketplace.md   store page for the VS Code Marketplace
README-openvsx.md       store page for Open VSX
```

## Development

```bash
npm install
npm test
npm run package
```

`npm test` checks the date logic, parsing, formats and activation. `npm run package` writes `dist/marketplace/*.vsix` and `dist/openvsx/*.vsix`.

Press <kbd>F5</kbd> in VS Code to start an Extension Development Host with the extension loaded.

The two registries get different store pages, so `npm run package` builds two files. Upload `dist/marketplace/*.vsix` to the VS Code Marketplace and `dist/openvsx/*.vsix` to Open VSX. GitHub Actions builds both on every push.

## Contributing

Bug reports and pull requests are welcome. If a date comes out wrong, please include the input, the output you expected, and your editor version.

## License

[MIT](LICENSE) © [Hasbati.com](https://hasbati.com/?utm_source=github&utm_medium=readme&utm_campaign=hijri_date_vscode)
