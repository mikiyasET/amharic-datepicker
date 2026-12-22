# Changelog

All notable changes to `amharic-datepicker` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

Add new entries under **[Unreleased]** as you make changes. `npm version <patch|minor|major>` moves them
into a dated release section automatically (see `scripts/release-changelog.mjs`).

## [Unreleased]

## [1.5.0] - 2026-12-22

### Added
- `AmharicTimePicker`: a component that picks only a time, with hour and minute wheels in the popup. It shows the Ethiopian clock (ቀን / ማታ) or the Gregorian one (AM / PM or 24-hour), and its value is a 24-hour `'HH:mm'` string, like `<input type="time">`. It supports `showCalendarSwitch`, `dualCalendar`, `locale`, `labels`, every theme, `primaryColor`, `customColors` and `size`.
- The `AmharicTimePickerProps` and `TimePickerValue` types are exported.

## [1.4.0] - 2026-12-17

### Added
- `showCalendarSwitch`: an Ethiopian / Gregorian switch at the top of the popup, so users can move between the two calendars themselves. Off by default. The selected day and time stay the same, and `onChange` keeps emitting in `calendarType` (or `outputFormat`), whichever calendar the user is looking at.
- `onCalendarTypeChange`: called when the user switches the calendar.
- `labels.ethiopianCalendar` and `labels.gregorianCalendar` rename the two sides of the switch.

### Changed
- The time row fills the popup's width as an even grid, with larger hour and minute selectors. The period (ቀን / ማታ, AM / PM) is now a two-way toggle instead of a dropdown. In range mode each time row sits under its label.

## [1.3.0] - 2026-12-12

### Added
- Ten named themes for `theme`, each a complete style (shapes, borders, shadows, header, typeface, today and selection markers as well as colors) with an Amharic name: `abay` (ዓባይ), `meskel` (መስቀል), `lelit` (ሌሊት), `buna` (ቡና), `kebero` (ከበሮ), `tibeb` (ጥበብ), `kelal` (ቀላል), `abeba` (አበባ), `fidel` (ፊደል) and `semay` (ሰማይ). `light` stays the default. `primaryColor` and `customColors` apply on top of any theme.
- `PICKER_THEMES` lists every theme with its Amharic name, meaning, description and whether it is dark. The `PickerTheme` and `PickerThemeInfo` types are exported.

### Fixed
- `primaryColor` now also colors the Save button, the Today button, today's dot, the input focus border and the range background. Before, those kept the default teal.

## [1.2.1] - 2026-12-11

### Changed
- README: the What's New section now describes v1.2 instead of v1.1.0.

## [1.2.0] - 2026-12-11

### Added
- `dualCalendar`: each day in the grid also shows its date in the other calendar (Gregorian under Ethiopian days, or Ethiopian under Gregorian days). A line above the weekdays names the months covered, and a preview bar shows the full date of the hovered or selected day.
- `locale` (`'am'` | `'en'`): the language of month names, weekday headers, buttons, time-of-day names and tooltips. With `'en'`, Ethiopian months are transliterated (መስከረም → Meskerem) and ዛሬ becomes Today. Gregorian month names always stay in their original form (January … December). Without `locale`, the picker looks the same as before.
- `weekdayNames` (`'english'` | `'transliterated'`): with `locale="en"`, choose Sun, Mon … or Ehud, Segno ….
- `valueType` (`'object'` | `'date'` | `'iso'`): `onChange` can return a native JS `Date` or an ISO string (`YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with time) instead of an object. `value`, `startDate`, `endDate`, `minDate` and `maxDate` accept the same type. Works with both calendars.
- `weekStartsOn` (`0`–`6`): the first day of the week in the grid, e.g. `1` for Monday.
- `hourCycle` (`12` | `24`): a 24-hour time selector in Gregorian mode.
- `labels`: override any single text (buttons, tooltips, month and weekday names, time-of-day names, ቀን / ማታ options, the dual-calendar tag). Exported as the `PickerLabels` type.

### Changed
- Requires `amharic-datepicker-utils` `^1.1.2`, which reads large Ge'ez numerals and date-only ISO strings correctly.

### Fixed
- With `showTime`, saving a date that had no time yet now saves the time shown in the selectors (12:00) instead of dropping it.
- Focusing and leaving the input without typing no longer calls `onChange` with the unchanged value.
- Switching `calendarType` no longer moves the selection to a different day. The selected date is converted to the new calendar, so the same real day stays selected.
- Typing a range with ISO dates (`2017-01-01 - 2017-01-10`) works. Before, every dash was treated as a range separator and the input was rejected.
- With `showTime`, changing only the minute or the period on a date that had no time yet no longer drops the time when saving.
- In Gregorian mode, a typed or passed `YYYY-MM-DD` string is read as that local day instead of UTC midnight, which was the previous day west of UTC.

## [1.1.1] - 2026-11-26

### Changed
- The time shown in the input uses all 8 Amharic periods (`ንጋት` … `እኩለ ሌሊት`) from `amharic-datepicker-utils` 1.1.1.
- Values whose `ampm` is any of the 8 period names are recognised as Ethiopian.

## [1.1.0] - 2026-11-06

### Added
- Typing dates into the input (`allowManualInput`), parsed on Enter or blur.
- `clearable`, `showTodayButton` (ዛሬ / Today) and `showCalendarIcon`.
- `minDate` and `maxDate` to disable dates outside a window.
- `useGeez` for Ge'ez day numbers.
- `disabled` and `readOnly`.
- `className`, `inputClassName` and `popupClassName`.
- `name`, `id`, `onFocus` and `onBlur` on the inner input, for forms.
- `value`, `startDate`, `endDate`, `minDate` and `maxDate` accept a JS `Date` or a string as well as an object (`DatePickerValue`).
- New `customColors` keys: `todayBtnBg`, `todayBtnText`, `todayIndicator`, `inputBg`, `inputBorder`, `inputFocusBorder`.
- A dot marks today in the calendar grid.
- Exports `compareEthDates` and the `CustomColors` and `DatePickerValue` types.

### Changed
- Redesigned styles for the input, popup and dark theme.
- `react` and `react-dom` (18 or later) are now peer dependencies.
- Requires `amharic-datepicker-utils` 1.1.0, whose new functions are all re-exported.
- License changed from ISC to MIT.

## [1.0.4] - 2026-06-02

### Changed
- The calendar logic moved to the new `amharic-datepicker-utils` package, which is now a dependency. All of its functions are still re-exported, so existing imports keep working.
- Added an `exports` map with ESM, CommonJS and type entry points.

## [1.0.3] - 2026-05-31

### Changed
- Packaging and publishing setup only. No changes to the component.

## [1.0.2] - 2026-05-31

### Changed
- Packaging and publishing setup only. No changes to the component.

## [1.0.1] - 2026-05-31

### Changed
- Package metadata (author, repository, issue tracker, keywords) and README image link. No changes to the component.

## [1.0.0] - 2026-05-26

### Added
- First release of `<AmharicDatePicker>`: a React date picker for the Ethiopian calendar, with a Gregorian mode (`calendarType`).
- `outputFormat` to choose the calendar of the emitted value independently of the one shown.
- Time selection (`showTime`) with the Ethiopian 12-hour clock (ቀን / ማታ) or AM/PM.
- Date ranges (`selectsRange`, `startDate`, `endDate`).
- Save / Cancel action bar (`showActions`).
- Month and year grid views.
- Theming: `theme` (light / dark), `primaryColor`, `customColors`, `size`, `placeholder`.
- Calendar conversion functions (`toEthiopian`, `toGregorian`, time helpers, name lists) exported from the package.
