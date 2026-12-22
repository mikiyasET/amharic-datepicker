# Amharic Date Picker

![Amharic Date Picker](https://raw.githubusercontent.com/mikiyasET/amharic-datepicker/main/assets/cover-1.jpg)

A modern, highly customizable, and beautiful React component for selecting Amharic (Ethiopian) dates and Gregorian dates. Built with zero heavy external calendar dependencies, powered by [`amharic-datepicker-utils`](https://www.npmjs.com/package/amharic-datepicker-utils).

> **Looking for the backend/logic-only package?** Use [`amharic-datepicker-utils`](https://www.npmjs.com/package/amharic-datepicker-utils) — the pure TypeScript astronomical conversion logic with zero UI or framework dependencies. This package (`amharic-datepicker`) depends on it automatically and re-exports all its functions.

---

## What's New 🚀

- **Time-only picker (`AmharicTimePicker`):** choose a time without a date, on the Ethiopian or the Gregorian clock, in any theme. See [Picking Only a Time](#13-picking-only-a-time).

## v1.4

- **Calendar switch (`showCalendarSwitch`):** an optional Ethiopian / Gregorian switch in the popup, so users choose the calendar they read. The selected day and time stay the same, and so does what `onChange` emits. See [Dual Calendar](#7-dual-calendar-ethiopian--gregorian).
- **A better time row:** hour and minute selectors that fill the popup's width, and a toggle for ቀን / ማታ or AM / PM.

## v1.3

- **12 themes (`theme`):** besides `light` and `dark`, ten complete styles named in Amharic, from the blue-gradient ዓባይ to the neo-brutalist ከበሮ and the manuscript-style ፊደል. See [Themes](#11-themes).

![Ranges, dual calendar, Ge'ez numerals and Gregorian mode](https://raw.githubusercontent.com/mikiyasET/amharic-datepicker/main/assets/cover-3.jpg)

## v1.2

- **Dual calendar (`dualCalendar`):** Each day also shows its date in the other calendar (Gregorian under Ethiopian days, or the reverse), with a preview of the full date of the hovered or selected day.
- **English for non-Amharic readers (`locale="en"`):** Transliterated Ethiopian months (`መስከረም` → `Meskerem`), English buttons (`ዛሬ` → `Today`) and time-of-day names. Choose weekday headers with `weekdayNames` (`Mon` or `Segno`).
- **Your own wording (`labels`):** Override any single text: buttons, tooltips, month, weekday and time-of-day names, for any language.
- **Use it as a plain Gregorian date picker:** `valueType="date"` or `"iso"` makes `onChange` return a JS `Date` or an ISO string, `weekStartsOn={1}` starts weeks on Monday, and `hourCycle={24}` gives a 24-hour clock.
- **Fixes:** switching `calendarType` keeps the selected day, typed ISO ranges and Gregorian ISO dates are read correctly, leaving the input without typing no longer fires `onChange`, and saving with `showTime` keeps the time shown.
- **Updated to `amharic-datepicker-utils@^1.1.2`.**

Full history: [CHANGELOG.md](https://github.com/mikiyasET/amharic-datepicker/blob/main/CHANGELOG.md).

### Earlier, in v1.1.0

- **Editable & Manual Typing (`allowManualInput`):** Directly type dates into the input field in Amharic (e.g. `መስከረም 1, 2017`) or standard numerical formats (`01/01/2017`, `2017-01-01`). Auto-validates and commits on Enter or Blur.
- **Clear Button (`clearable`):** Instant clear button (`×`) to reset selection.
- **"Today" Quick Jump (`showTodayButton`):** One-click button (`ዛሬ` / `Today`) to navigate and select the current day.
- **Real-World "Today" Indicator:** Calendar grid visually marks the current day with a subtle dot indicator so users never lose orientation.
- **Ge'ez Numerals (`useGeez`):** Optionally display day numbers using traditional Ge'ez numerals (`፩`, `፪`, `፫`, `፲`, `፳`, `፴`...).
- **Date Range Restrictions (`minDate` & `maxDate`):** Disable dates outside an allowed range.
- **Flexible Value Types (`DatePickerValue`):** Pass `EthDateValue`, native JavaScript `Date`, or date strings seamlessly.
- **Updated to `amharic-datepicker-utils@^1.1.0`:** Powered by verified astronomical JDN algorithms with 100% leap year and Pagume accuracy.
- **Refined Modern Styling:** Redesigned inputs, rounded cards, smooth drop-shadows, and enhanced dark mode palette.

---

## Installation

```bash
# npm
npm install amharic-datepicker

# pnpm
pnpm add amharic-datepicker

# yarn
yarn add amharic-datepicker

# bun
bun add amharic-datepicker
```

> **Note:** Requires React 18 or 19 (`react` and `react-dom` as peer dependencies). Styles are bundled and injected automatically — no extra `.css` imports required!

---

## Quick Start

### Basic Usage

```tsx
import React, { useState } from 'react';
import { AmharicDatePicker, type EthDateValue, toEthiopian } from 'amharic-datepicker';

function App() {
  const [date, setDate] = useState<EthDateValue | null>(() => {
    const now = new Date();
    return toEthiopian(now.getFullYear(), now.getMonth() + 1, now.getDate());
  });

  return (
    <div style={{ padding: 20 }}>
      <h3>Pick an Ethiopian Date</h3>
      <AmharicDatePicker 
        value={date} 
        onChange={setDate}
        clearable={true}
        allowManualInput={true}
      />
      {date && (
        <p>Selected: {date.year}/{date.month}/{date.day}</p>
      )}
    </div>
  );
}

export default App;
```

---

## Key Features & Examples

### 1. Manual Typing & Editable Input
Users can type dates directly into the input. Pressing **Enter** or clicking away (**blur**) parses and validates the date automatically:

```tsx
<AmharicDatePicker 
  value={date}
  onChange={setDate}
  allowManualInput={true} // Enabled by default
  placeholder="Type e.g. መስከረም 1, 2017 or 01/01/2017"
/>
```

### 2. Traditional Ge'ez Numerals
Display calendar dates in authentic Ethiopian Ge'ez digits:

```tsx
<AmharicDatePicker 
  value={date}
  onChange={setDate}
  useGeez={true} // Renders ፩, ፪, ፫ ... ፴
/>
```

### 3. Quick "Today" Jump Button
Jump instantly to today's Ethiopian date:

```tsx
<AmharicDatePicker 
  value={date}
  onChange={setDate}
  showTodayButton={true} // Adds "ዛሬ" button in action bar
/>
```

### 4. Min & Max Date Constraints
Restrict the selectable date range:

```tsx
<AmharicDatePicker 
  value={date}
  onChange={setDate}
  minDate={{ year: 2017, month: 1, day: 1 }}
  maxDate={new Date()} // Can also be a JS Date or string
/>
```

### 5. Date Range Selection
Select a start and end date range:

```tsx
function RangeExample() {
  const [range, setRange] = useState<[EthDateValue | null, EthDateValue | null]>([null, null]);

  return (
    <AmharicDatePicker 
      selectsRange={true}
      startDate={range[0]}
      endDate={range[1]}
      onChange={setRange}
      placeholder="Select Date Range..."
    />
  );
}
```

### 6. Time Selection
Enable Ethiopian 12-hour time or Gregorian time:

```tsx
<AmharicDatePicker 
  value={date}
  onChange={setDate}
  showTime={true}
  calendarType="ethiopian" // Ethiopian time (ንጋት, ጠዋት, ከሰዓት, ወደ ማታ, ምሽት, ማታ, ሌሊት, እኩለ ሌሊት)
/>
```

### 7. Dual Calendar (Ethiopian & Gregorian)
Switch between Ethiopian (Amharic) and Gregorian calendars on the fly:

```tsx
<AmharicDatePicker 
  calendarType="gregorian" // UI renders Western Gregorian calendar
  outputFormat="ethiopian"  // Automatically converts emitted value to Ethiopian!
/>
```

To let the user switch, turn on `showCalendarSwitch`. It adds an Ethiopian / Gregorian switch to the popup. The selected day and time stay the same, and `onChange` keeps emitting in `calendarType` (or `outputFormat`), so your data doesn't change with the view:

```tsx
<AmharicDatePicker
  value={date}
  onChange={setDate}
  showCalendarSwitch
  onCalendarTypeChange={(calendarType) => console.log(calendarType)} // optional
/>
```

### 8. Gregorian Preview (`dualCalendar`)
Show the Gregorian date of every Ethiopian day right in the grid, plus a preview of the full date for the hovered or selected day. In Gregorian mode it shows Ethiopian dates instead:

```tsx
<AmharicDatePicker
  value={date}
  onChange={setDate}
  dualCalendar
/>
```

### 9. English Names & Custom Text (`locale`, `labels`)
For users who don't read Amharic, `locale="en"` shows Ethiopian months in Latin letters (`Meskerem`, `Tikimt` …), English weekdays and English buttons (`Today`, `Cancel`, `Apply`). Values are the same in every language.

```tsx
<AmharicDatePicker
  value={date}
  onChange={setDate}
  locale="en"
  weekdayNames="transliterated" // Ehud, Segno … instead of Sun, Mon …
/>

// Or replace any single text, in any language:
<AmharicDatePicker
  locale="en"
  labels={{ today: "Aujourd'hui", cancel: 'Annuler', save: 'Valider' }}
/>
```

`PickerLabels` keys: `today`, `cancel`, `save`, `rangeStart`, `rangeEnd`, `dayHalf`, `nightHalf`, `months`, `weekdays`, `periods`, `ethiopianCalendar`, `gregorianCalendar`, `otherCalendar`, `clear`, `openCalendar`, `previous`, `next`.

### 10. As a Plain Gregorian Date Picker
No second date picker is needed for Gregorian dates. Use English text, JS `Date` values, Monday-first weeks and a 24-hour clock:

```tsx
const [date, setDate] = useState<Date | null>(new Date());

<AmharicDatePicker
  calendarType="gregorian"
  locale="en"
  valueType="date"   // or "iso" for 'YYYY-MM-DD' strings
  weekStartsOn={1}
  showTime
  hourCycle={24}
  value={date}
  onChange={setDate}
/>
```

`valueType="date"` also works with the Ethiopian calendar: users see Ethiopian dates and your app receives a normal `Date`.

### 11. Themes
![Default + 10 named themes](https://raw.githubusercontent.com/mikiyasET/amharic-datepicker/main/assets/cover-2.jpg)

Twelve themes: the default (`light`), its `dark` version, and ten complete styles named in Amharic. The named themes change more than color: corner and day-cell shapes, the header, borders, shadows, typeface, and how today and the selection are marked.

```tsx
<AmharicDatePicker value={date} onChange={setDate} theme="abay" />
```

| Theme | Name | Meaning | Look |
|---|---|---|---|
| `light` | ነባሪ | Default | The original clean teal look (default). |
| `dark` | ጨለማ | Dark | The original look on a slate dark background. |
| `abay` | ዓባይ | The Blue Nile | Deep-blue gradient header, round days, pill buttons, soft depth. |
| `meskel` | መስቀል | Meskel (the golden Adey Abeba daisy) | Warm gold on cream, rounded-square days, glowing selection. |
| `lelit` | ሌሊት | Night | Deep indigo dark mode with a violet glow. |
| `buna` | ቡና | Coffee | Espresso and cream, rounded squares, a cosy card. |
| `kebero` | ከበሮ | Drum | Loud neo-brutalist: thick ink borders, hard shadows, square cells. |
| `tibeb` | ጥበብ | Tibeb (the woven border of a habesha kemis) | Green, gold and red woven stripe, serif type, crisp corners. |
| `kelal` | ቀላል | Simple | Monochrome and quiet: hairlines, no glow, small-caps weekdays. |
| `abeba` | አበባ | Flower | Playful pink bubbles, extra-round everything. |
| `fidel` | ፊደል | Fidel (the Ge'ez script) | A parchment manuscript: serif type, black and red ink, ringed selection. |
| `semay` | ሰማይ | Sky | Soft blue sky gradient with airy, glass-like surfaces. |

`primaryColor` and `customColors` still apply on top of any theme. `PICKER_THEMES` lists every theme with its Amharic name, meaning and whether it is dark, e.g. to build a theme switcher:

```tsx
import { PICKER_THEMES, type PickerTheme } from 'amharic-datepicker';

<select value={theme} onChange={(e) => setTheme(e.target.value as PickerTheme)}>
  {PICKER_THEMES.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.meaning})</option>)}
</select>
```

### 12. Dark Mode & Custom Colors
Supports modern Dark Mode out of the box and full custom theme tokens:

```tsx
<AmharicDatePicker 
  theme="dark"
  primaryColor="#10b981" // Custom primary emerald accent
  customColors={{
    hoverBg: '#1f2937',
    monthHeader: '#f9fafb',
    saveBtnBg: '#10b981',
  }}
/>
```

---

### 13. Picking Only a Time

`AmharicTimePicker` picks a time without a date. Its value is a 24-hour `'HH:mm'` string, like `<input type="time">`, whichever clock the user sees:

```tsx
import { useState } from 'react';
import { AmharicTimePicker } from 'amharic-datepicker';

const [time, setTime] = useState<string | null>('20:00'); // shown as ምሽት 2:00

<AmharicTimePicker
  value={time}
  onChange={setTime}
  showCalendarSwitch   // let the user switch to AM / PM
  dualCalendar         // also show the time on the other clock
/>
```

Scroll or drag the wheels, click a value, or use the arrow keys. `Enter` saves and `Escape` cancels.

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `'HH:mm' \| { hour, minute } \| Date \| null` | — | The time, on the 24-hour clock. Leave it out to let the picker keep its own state |
| `onChange` | `(value: string \| null) => void` | — | Gets `'HH:mm'` on Save, or `null` when cleared |
| `calendarType` | `'ethiopian' \| 'gregorian'` | `'ethiopian'` | The clock: ቀን / ማታ, or AM / PM |
| `hourCycle` | `12 \| 24` | `12` | 24-hour wheel on the Gregorian clock |
| `title` | `string` | `ሰዓት ይምረጡ` / `Select time` | Text over the time in the popup |
| `showClockIcon` | `boolean` | `true` | Clock icon in the input |
| `showActions` | `boolean` | `true` | Cancel / Save bar. Without it every change is emitted at once |
| `name` | `string` | — | Adds a form field holding `'HH:mm'` |

It also takes these props, which work as they do on `AmharicDatePicker`: `showCalendarSwitch`, `onCalendarTypeChange`, `dualCalendar`, `locale`, `labels`, `placeholder`, `clearable`, `theme`, `primaryColor`, `customColors`, `size`, `disabled`, `className`, `inputClassName`, `popupClassName`, `id`, `onFocus` and `onBlur`.

---

## Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `DatePickerValue` | — | The selected date (`EthDateValue`, `Date`, string, or `null` for empty). If omitted, the picker manages its own state and starts on today |
| `onChange` | `(value: any) => void` | — | Callback when date or time is selected or changed |
| `allowManualInput` | `boolean` | `true` | Allows typing dates directly into the input field |
| `clearable` | `boolean` | `false` | Shows a clear (`×`) button when a date is selected |
| `showTodayButton` | `boolean` | `true` | Shows quick "ዛሬ / Today" jump button in the actions bar |
| `showCalendarIcon` | `boolean` | `true` | Shows calendar icon inside the input |
| `useGeez` | `boolean` | `false` | Renders calendar day numbers as Ge'ez numerals (`፩`, `፪`...) |
| `minDate` | `DatePickerValue` | `undefined` | Disables dates before this date |
| `maxDate` | `DatePickerValue` | `undefined` | Disables dates after this date |
| `placeholder` | `string` | `"ቀን ይምረጡ / Select Date"` | Placeholder text for input |
| `calendarType` | `'ethiopian' \| 'gregorian'` | `'ethiopian'` | Calendar system used by the UI |
| `outputFormat` | `'ethiopian' \| 'gregorian'` | `undefined` | Calendar that `onChange` emits and `value` is read in, regardless of `calendarType`. Without it, values are in `calendarType` |
| `showCalendarSwitch` | `boolean` | `false` | Shows an Ethiopian / Gregorian switch in the popup. It changes only what the user sees, not what `onChange` emits |
| `onCalendarTypeChange` | `(calendarType) => void` | `undefined` | Called when the user switches the calendar |
| `showTime` | `boolean` | `false` | Whether to show the time picker section |
| `showActions` | `boolean` | `true` | Show or hide the Save / Cancel action bar |
| `selectsRange` | `boolean` | `false` | Enable date range selection mode |
| `startDate` | `DatePickerValue` | `null` | Start date for range selection |
| `endDate` | `DatePickerValue` | `null` | End date for range selection |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Sizing scale for the input and dropdown |
| `theme` | `PickerTheme` | `'light'` | `'light'`, `'dark'` or a named theme: `'abay'`, `'meskel'`, `'lelit'`, `'buna'`, `'kebero'`, `'tibeb'`, `'kelal'`, `'abeba'`, `'fidel'`, `'semay'` (see Themes) |
| `primaryColor` | `string` | `"#0b7077"` | Brand accent color |
| `customColors` | `CustomColors` | `{}` | Detailed color token overrides (see below) |
| `disabled` | `boolean` | `false` | Disables interaction and dims appearance |
| `readOnly` | `boolean` | `false` | Prevents manual typing while still allowing popup selection |
| `className` | `string` | `""` | Custom CSS class on container wrapper |
| `inputClassName` | `string` | `""` | Custom CSS class on input field |
| `popupClassName` | `string` | `""` | Custom CSS class on dropdown popup |
| `name` | `string` | — | `name` attribute of the inner `<input>` (for native forms) |
| `id` | `string` | — | `id` of the inner `<input>` (for `<label htmlFor>`) |
| `onFocus` / `onBlur` | `(e: React.FocusEvent<HTMLInputElement>) => void` | — | Input focus events |
| `dualCalendar` | `boolean` | `false` | Also show each day's date in the other calendar, with a preview of the full date |
| `locale` | `'am' \| 'en'` | Amharic for Ethiopian, English for Gregorian | Language of month and weekday names, buttons and time-of-day names |
| `weekdayNames` | `'english' \| 'transliterated'` | `'english'` | With `locale="en"`: `Sun, Mon …` or `Ehud, Segno …` |
| `labels` | `PickerLabels` | — | Override any single text (see below) |
| `valueType` | `'object' \| 'date' \| 'iso'` | `'object'` | What `onChange` returns: an object, a JS `Date`, or an ISO string. `value` and the other date props accept the same type |
| `weekStartsOn` | `0`–`6` | `0` (Sunday) | First day of the week in the grid, e.g. `1` for Monday |
| `hourCycle` | `12 \| 24` | `12` | 24-hour time selector in Gregorian mode |

---

## TypeScript Types

### `EthDateValue`

```typescript
export interface EthDateValue {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  ampm?: 'ቀን' | 'ማታ' | 'ንጋት' | 'ጠዋት' | 'ከሰዓት' | 'ወደ ማታ' | 'ምሽት' | 'ሌሊት' | 'እኩለ ሌሊት' | 'AM' | 'PM' | string;
}
```

### `DatePickerValue`

```typescript
export type DatePickerValue = EthDateValue | Date | string | null | undefined;
```

### `CustomColors`

```typescript
export interface CustomColors {
  text?: string;
  selectedText?: string;
  hoverBg?: string;
  hoverText?: string;
  selectedHoverText?: string;
  disabledText?: string;
  monthHeader?: string;
  saveBtnBg?: string;
  saveBtnText?: string;
  cancelBtnBg?: string;
  cancelBtnText?: string;
  todayBtnBg?: string;
  todayBtnText?: string;
  inRangeBg?: string;
  inputBg?: string;
  inputBorder?: string;
  inputFocusBorder?: string;
  todayIndicator?: string;
}
```

---

## Re-exported Utility Functions

All calendar functions from [`amharic-datepicker-utils`](https://www.npmjs.com/package/amharic-datepicker-utils) are directly exported by this package:

```typescript
import { 
  toEthiopian, 
  toGregorian, 
  toGregorianDate,
  formatEthiopian,
  parseEthiopianDate,
  toGeez,
  fromGeez,
  ethMonths, 
  ethDays,
  compareEthDates
} from 'amharic-datepicker';

// Format Ethiopian date with tokens
formatEthiopian({ year: 2017, month: 1, day: 1 }, 'MMMM DD, YYYY');
// => "መስከረም 01, 2017"

// Convert numbers to Ge'ez numerals
toGeez(2017); // => "፳፻፲፯"
toGeez(1);    // => "፩"
```

---

## Running the Example Locally

The repository includes a playground demo app:

```bash
# 1. Build the library
npm install
npm run build

# 2. Run the example app
cd example
npm install
npm run dev
```

---

## License

MIT © [Mikiyas Lemlemu](https://github.com/mikiyasET) • Powered by [Codeabay](https://codeabay.com)
