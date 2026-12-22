import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X } from 'lucide-react';
import type { PickerTheme } from './themes';
import { 
    ethMonths,
    ethMonthsEn,
    ethDays,
    ethDaysEn,
    type EthTimePeriod,
    getDaysInMonth,
    getFirstDayOfMonth, 
    toEthiopian, 
    type EthAMPM,
    ethAMPMs,
    toEthiopianTime,
    getEthTimePeriod,
    toGregorianTime,
    gregMonths,
    gregDays,
    gregAMPMs,
    type GregAMPM,
    getGregFirstDayOfMonth,
    getGregDaysInMonth,
    toGregorianTime12h,
    toGregorian,
    toGregorianTime24h,
    compareEthDates,
    isValidEthDate,
    parseEthiopianDate,
    toGeez,
    toGregorianDate
} from 'amharic-datepicker-utils';
import './AmharicDatePicker.css';

export { compareEthDates };

export interface EthDateValue {
    year: number;
    month: number;
    day: number;
    hour?: number;
    minute?: number;
    ampm?: EthAMPM | GregAMPM | string;
}

export type DatePickerValue = EthDateValue | Date | string | null | undefined;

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

/** Override any text the picker shows. Every key is optional; unset keys use the `locale` default. */
export interface PickerLabels {
    today?: string;
    cancel?: string;
    save?: string;
    rangeStart?: string;
    rangeEnd?: string;
    clear?: string;           // tooltip of the × button
    openCalendar?: string;    // tooltip of the calendar button
    previous?: string;        // tooltip of ‹
    next?: string;            // tooltip of ›
    dayHalf?: string;         // how the ቀን (day) option is shown in the time selector
    nightHalf?: string;       // how the ማታ (night) option is shown in the time selector
    ethiopianCalendar?: string; // the Ethiopian side of the calendar switch
    gregorianCalendar?: string; // the Gregorian side of the calendar switch
    otherCalendar?: string;   // tag in front of the dualCalendar preview, e.g. "Gregorian"
    months?: readonly string[];   // names for the calendar being shown (13 Ethiopian or 12 Gregorian)
    weekdays?: readonly string[]; // 7 weekday headers, Sunday first
    periods?: Partial<Record<EthTimePeriod, string>>; // names for the 8 Ethiopian time periods in the input
}

type ResolvedText = Required<Omit<PickerLabels, 'months' | 'weekdays' | 'periods'>> & { placeholder: string; todayTitle: string };

export const PERIODS_EN: Record<EthTimePeriod, string> = {
    'እኩለ ሌሊት': 'Midnight',
    'ሌሊት': 'Late night',
    'ንጋት': 'Dawn',
    'ጠዋት': 'Morning',
    'ከሰዓት': 'Afternoon',
    'ወደ ማታ': 'Dusk',
    'ምሽት': 'Evening',
    'ማታ': 'Night',
};

export const TEXT: Record<'am' | 'en', Omit<ResolvedText, 'otherCalendar'>> = {
    am: {
        today: 'ዛሬ', cancel: 'ሰርዝ', save: 'አስቀምጥ', rangeStart: 'መጀመሪያ', rangeEnd: 'መጨረሻ',
        clear: 'ቀን አጽዳ', openCalendar: 'ቀን ይምረጡ', previous: 'ቀዳሚ', next: 'ቀጣይ',
        dayHalf: 'ቀን', nightHalf: 'ማታ', placeholder: 'ቀን ይምረጡ', todayTitle: 'ዛሬ',
        ethiopianCalendar: 'የኢትዮጵያ', gregorianCalendar: 'የግሪጎሪያን',
    },
    en: {
        today: 'Today', cancel: 'Cancel', save: 'Apply', rangeStart: 'Start', rangeEnd: 'End',
        clear: 'Clear date', openCalendar: 'Pick date', previous: 'Previous', next: 'Next',
        dayHalf: 'Day', nightHalf: 'Night', placeholder: 'Select date', todayTitle: 'Today',
        ethiopianCalendar: 'Ethiopian', gregorianCalendar: 'Gregorian',
    },
};

/** Text used when no `locale` is given — exactly what earlier versions showed. */
export const legacyText = (isGreg: boolean): Omit<ResolvedText, 'otherCalendar'> => ({
    ...(isGreg ? TEXT.en : TEXT.am),
    rangeStart: 'መጀመሪያ / Start',
    rangeEnd: 'መጨረሻ / End',
    clear: 'ቀን አጽዳ / Clear date',
    openCalendar: 'ቀን ይምረጡ / Pick date',
    previous: 'ቀዳሚ / Previous',
    next: 'ቀጣይ / Next',
    dayHalf: 'ቀን',
    nightHalf: 'ማታ',
    placeholder: 'ቀን ይምረጡ / Select Date',
    todayTitle: 'ዛሬ / Today',
    // Each name in its own language, so the switch reads the same on both sides.
    ethiopianCalendar: 'የኢትዮጵያ',
    gregorianCalendar: 'Gregorian',
});

/** `primaryColor` and `customColors` as the CSS variables the stylesheet reads. */
export const themeVariables = (primaryColor?: string, customColors?: CustomColors) => ({
    ...(primaryColor ? { '--eth-dp-primary': primaryColor } : {}),
    ...(customColors?.text ? { '--eth-dp-text': customColors.text } : {}),
    ...(customColors?.selectedText ? { '--eth-dp-selected-text': customColors.selectedText } : {}),
    ...(customColors?.hoverBg ? { '--eth-dp-hover-bg': customColors.hoverBg } : {}),
    ...(customColors?.hoverText ? { '--eth-dp-hover-text': customColors.hoverText } : {}),
    ...(customColors?.selectedHoverText ? { '--eth-dp-selected-hover-text': customColors.selectedHoverText } : {}),
    ...(customColors?.disabledText ? { '--eth-dp-disabled-text': customColors.disabledText } : {}),
    ...(customColors?.monthHeader ? { '--eth-dp-month-header': customColors.monthHeader } : {}),
    ...(customColors?.saveBtnBg ? { '--eth-dp-save-bg': customColors.saveBtnBg } : {}),
    ...(customColors?.saveBtnText ? { '--eth-dp-save-text': customColors.saveBtnText } : {}),
    ...(customColors?.cancelBtnBg ? { '--eth-dp-cancel-bg': customColors.cancelBtnBg } : {}),
    ...(customColors?.cancelBtnText ? { '--eth-dp-cancel-text': customColors.cancelBtnText } : {}),
    ...(customColors?.todayBtnBg ? { '--eth-dp-today-bg': customColors.todayBtnBg } : {}),
    ...(customColors?.todayBtnText ? { '--eth-dp-today-text': customColors.todayBtnText } : {}),
    ...(customColors?.inRangeBg ? { '--eth-dp-in-range-bg': customColors.inRangeBg } : {}),
    ...(customColors?.inputBg ? { '--eth-dp-input-bg': customColors.inputBg } : {}),
    ...(customColors?.inputBorder ? { '--eth-dp-input-border': customColors.inputBorder } : {}),
    ...(customColors?.inputFocusBorder ? { '--eth-dp-input-focus-border': customColors.inputFocusBorder } : {}),
    ...(customColors?.todayIndicator ? { '--eth-dp-today-indicator': customColors.todayIndicator } : {}),
} as React.CSSProperties);

export interface AmharicDatePickerProps {
    value?: DatePickerValue;
    startDate?: DatePickerValue;
    endDate?: DatePickerValue;
    onChange?: (value: any) => void;
    showTime?: boolean;
    showActions?: boolean;
    calendarType?: 'ethiopian' | 'gregorian';
    outputFormat?: 'ethiopian' | 'gregorian';
    showCalendarSwitch?: boolean;   // Let the user switch the popup between Ethiopian and Gregorian (default: false)
    onCalendarTypeChange?: (calendarType: 'ethiopian' | 'gregorian') => void; // The user switched the calendar
    theme?: PickerTheme;            // 'light' (default), 'dark' or one of the named themes (see PICKER_THEMES)
    primaryColor?: string;
    customColors?: CustomColors;
    selectsRange?: boolean;
    size?: 'small' | 'medium' | 'large';
    placeholder?: string;
    
    // Modern features & options
    allowManualInput?: boolean;     // Enable manual typing into input (default: true)
    clearable?: boolean;            // Show clear 'X' button (default: false)
    showTodayButton?: boolean;      // Show quick "Today / ዛሬ" jump button (default: true)
    showCalendarIcon?: boolean;     // Show calendar icon inside the input (default: true)
    minDate?: DatePickerValue;      // Minimum selectable date
    maxDate?: DatePickerValue;      // Maximum selectable date
    useGeez?: boolean;              // Display Ethiopian day numerals in Ge'ez (፩, ፪, ፫...) (default: false)
    disabled?: boolean;             // Disables user interaction completely
    readOnly?: boolean;             // Prevents typing, popup can still open
    className?: string;             // Custom wrapper CSS class
    inputClassName?: string;        // Custom input CSS class
    popupClassName?: string;        // Custom popup dropdown CSS class
    name?: string;                  // HTML form field name
    id?: string;                    // HTML element id
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
    onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;

    // Language & dual calendar
    dualCalendar?: boolean;         // Also show each day's date in the other calendar, plus a preview line (default: false)
    locale?: 'am' | 'en';           // Language of names and buttons. Default: Amharic for the Ethiopian calendar, English for Gregorian
    weekdayNames?: 'english' | 'transliterated'; // With locale 'en': Sun, Mon… or Ehud, Segno… (default: 'english')
    labels?: PickerLabels;          // Override any individual text

    // Plain Gregorian use
    valueType?: 'object' | 'date' | 'iso'; // What onChange emits: { year, month, day… } (default), a JS Date, or an ISO string
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6; // First column of the grid: 0 = Sunday (default), 1 = Monday …
    hourCycle?: 12 | 24;            // Gregorian time selector: 12-hour with AM/PM (default) or 24-hour
}

type ViewState = 'date' | 'month' | 'year';

export const AmharicDatePicker: React.FC<AmharicDatePickerProps> = (props) => {
    const { 
        value, 
        startDate, 
        endDate, 
        onChange, 
        showTime = false, 
        showActions = true, 
        calendarType = 'ethiopian', 
        outputFormat,
        showCalendarSwitch = false,
        onCalendarTypeChange,
        theme = 'light',
        primaryColor,
        customColors,
        selectsRange = false,
        size = 'medium',
        placeholder,
        allowManualInput = true,
        clearable = false,
        showTodayButton = true,
        showCalendarIcon = true,
        minDate,
        maxDate,
        useGeez = false,
        disabled = false,
        readOnly = false,
        className = '',
        inputClassName = '',
        popupClassName = '',
        name,
        id,
        onBlur,
        onFocus,
        dualCalendar = false,
        locale,
        weekdayNames = 'english',
        labels,
        valueType = 'object',
        weekStartsOn = 0,
        hourCycle = 12
    } = props;

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const isUserTypingRef = useRef<boolean>(false);

    const [isOpen, setIsOpen] = useState(false);
    const [popupPosition, setPopupPosition] = useState<'bottom' | 'top'>('bottom');
    const [peekDate, setPeekDate] = useState<EthDateValue | null>(null);

    // ── Calendar shown ────────────────────────────────────────────────
    // `calendarType` is the app's calendar: props are read in it and, unless `outputFormat` says
    // otherwise, onChange emits in it. With `showCalendarSwitch` the user can look at the other one.
    const homeIsGreg = calendarType === 'gregorian';
    const [shownCalendar, setShownCalendar] = useState(calendarType);
    const [shownFor, setShownFor] = useState(calendarType);
    if (shownFor !== calendarType) {
        // The app changed calendarType: follow it.
        setShownFor(calendarType);
        setShownCalendar(calendarType);
    }
    const isGreg = showCalendarSwitch && shownFor === calendarType ? shownCalendar === 'gregorian' : homeIsGreg;
    const emitFormat = outputFormat ?? (showCalendarSwitch ? calendarType : undefined);

    // ── Language ──────────────────────────────────────────────────────
    // Without `locale`, keep the original behaviour: Amharic text for the Ethiopian
    // calendar, English for Gregorian, bilingual tooltips.
    const lang: 'am' | 'en' = locale ?? (isGreg ? 'en' : 'am');
    const { months: customMonths, weekdays: customWeekdays, periods: customPeriods, ...customText } = labels || {};
    const text: ResolvedText = {
        ...(locale ? TEXT[locale] : legacyText(isGreg)),
        otherCalendar: isGreg ? (lang === 'en' ? 'Ethiopian' : 'ዓ.ም') : (lang === 'en' ? 'Gregorian' : 'እ.ኤ.አ'),
        ...Object.fromEntries(Object.entries(customText).filter(([, v]) => v !== undefined)),
    };
    // Gregorian months always keep their original names (December, not ዲሴምበር), in every locale.
    const monthNames: readonly string[] = (isGreg === homeIsGreg ? customMonths : undefined) ?? (isGreg
        ? gregMonths
        : (lang === 'en' ? ethMonthsEn : ethMonths));
    const otherMonthNames: readonly string[] = isGreg
        ? (lang === 'en' ? ethMonthsEn : ethMonths)
        : gregMonths;
    const weekdayHeaders: readonly string[] = customWeekdays ?? (lang === 'am'
        ? ethDays.map(d => d.substring(0, 3))
        : (weekdayNames === 'transliterated' ? ethDaysEn : gregDays).map(d => d.slice(0, 3)));
    const periodName = (p: EthTimePeriod): string => customPeriods?.[p] ?? (lang === 'en' ? PERIODS_EN[p] : p);

    // Conversion helpers between calendars
    const toGregorianValue = (d: EthDateValue): EthDateValue => {
        const greg = toGregorian(d.year, d.month, d.day);
        if (showTime && d.hour) {
            const gTime = toGregorianTime(d.hour, d.minute || 0, (d.ampm as EthAMPM) || 'ቀን');
            const gTime12 = toGregorianTime12h(gTime.hour);
            return { 
                year: greg.year, 
                month: greg.month, 
                day: greg.day, 
                hour: gTime12.hour, 
                minute: gTime.minute, 
                ampm: gTime12.ampm 
            };
        }
        return { year: greg.year, month: greg.month, day: greg.day };
    };

    const toEthiopianValue = (d: EthDateValue): EthDateValue => {
        const eth = toEthiopian(d.year, d.month, d.day);
        if (showTime && d.hour) {
            const gTime24 = toGregorianTime24h(d.hour, (d.ampm as GregAMPM) || 'AM');
            const ethTime = toEthiopianTime(gTime24, d.minute || 0);
            return { 
                year: eth.year, 
                month: eth.month, 
                day: eth.day, 
                hour: ethTime.hour, 
                minute: ethTime.minute, 
                ampm: ethTime.ampm 
            };
        }
        return { year: eth.year, month: eth.month, day: eth.day };
    };

    // Helper: Normalize any DatePickerValue (Date | string | EthDateValue | null)
    const normalizeDate = (val: DatePickerValue, greg: boolean = isGreg): EthDateValue | null => {
        if (!val) return null;

        if (val instanceof Date) {
            if (isNaN(val.getTime())) return null;
            if (greg) {
                const timeObj = toGregorianTime12h(val.getHours());
                return {
                    year: val.getFullYear(),
                    month: val.getMonth() + 1,
                    day: val.getDate(),
                    ...(showTime ? { hour: timeObj.hour, minute: val.getMinutes(), ampm: timeObj.ampm } : {})
                };
            } else {
                const eth = toEthiopian(val.getFullYear(), val.getMonth() + 1, val.getDate());
                if (showTime) {
                    const ethTime = toEthiopianTime(val.getHours(), val.getMinutes());
                    return { ...eth, ...ethTime };
                }
                return eth;
            }
        }

        if (typeof val === 'string') {
            const trimmed = val.trim();
            if (!trimmed) return null;

            if (!greg) {
                const parsedEth = parseEthiopianDate(trimmed);
                if (parsedEth && isValidEthDate(parsedEth.year, parsedEth.month, parsedEth.day)) {
                    return parsedEth;
                }
                // Try numeric regex: DD/MM/YYYY or YYYY-MM-DD
                const m = trimmed.match(/^(\d{1,4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,4})$/);
                if (m) {
                    let y: number, mo: number, d: number;
                    if (m[1].length === 4) {
                        y = parseInt(m[1], 10);
                        mo = parseInt(m[2], 10);
                        d = parseInt(m[3], 10);
                    } else {
                        d = parseInt(m[1], 10);
                        mo = parseInt(m[2], 10);
                        y = parseInt(m[3], 10);
                    }
                    if (isValidEthDate(y, mo, d)) {
                        return { year: y, month: mo, day: d };
                    }
                }
                // Fallback: Check if valid ISO string
                const gDate = new Date(trimmed);
                if (!isNaN(gDate.getTime())) {
                    const eth = toEthiopian(gDate.getFullYear(), gDate.getMonth() + 1, gDate.getDate());
                    return eth;
                }
            } else {
                // Date-only ISO ("2024-11-06") would be parsed by `Date` as UTC midnight,
                // i.e. the previous day west of UTC — build it in local time instead.
                const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
                const gDate = iso
                    ? new Date(parseInt(iso[1], 10), parseInt(iso[2], 10) - 1, parseInt(iso[3], 10))
                    : new Date(trimmed);
                if (!isNaN(gDate.getTime())) {
                    const timeObj = toGregorianTime12h(gDate.getHours());
                    return {
                        year: gDate.getFullYear(),
                        month: gDate.getMonth() + 1,
                        day: gDate.getDate(),
                        ...(showTime ? { hour: timeObj.hour, minute: gDate.getMinutes(), ampm: timeObj.ampm } : {})
                    };
                }
            }
            return null;
        }

        if (typeof val === 'object' && 'year' in val && 'month' in val && 'day' in val) {
            const raw = { ...val };
            if (outputFormat === 'gregorian' && !greg) {
                return toEthiopianValue(raw);
            }
            if (outputFormat === 'ethiopian' && greg) {
                return toGregorianValue(raw);
            }
            if (greg && (raw.month === 13 || raw.ampm === 'ቀን' || raw.ampm === 'ማታ' || raw.ampm === 'ንጋት' || raw.ampm === 'ጠዋት' || raw.ampm === 'ከሰዓት' || raw.ampm === 'ወደ ማታ' || raw.ampm === 'ምሽት' || raw.ampm === 'ሌሊት' || raw.ampm === 'እኩለ ሌሊት')) {
                return toGregorianValue(raw);
            }
            if (!greg && (raw.ampm === 'AM' || raw.ampm === 'PM')) {
                return toEthiopianValue(raw);
            }
            return raw;
        }

        return null;
    };

    // With valueType 'iso', strings passed in props are the Gregorian ISO strings onChange emitted,
    // so read them as such (otherwise Ethiopian mode would read "2026-12-11" as an Ethiopian date).
    // Text the user types is still read by normalizeDate directly.
    // Props are always read in the app's calendar, then shown in the one the user switched to.
    const normalizeProp = (val: DatePickerValue): EthDateValue | null => {
        const d = readProp(val);
        if (!d || isGreg === homeIsGreg) return d;
        return isGreg ? toGregorianValue(d) : toEthiopianValue(d);
    };

    const readProp = (val: DatePickerValue): EthDateValue | null => {
        if (valueType === 'iso' && typeof val === 'string') {
            const m = val.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
            if (m) return normalizeDate(new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)), homeIsGreg);
        }
        return normalizeDate(val, homeIsGreg);
    };

    // A selection as a native Date (local time). Uses the time only when showTime is on.
    const toJsDate = (d: EthDateValue): Date => {
        const hasTime = showTime && !!d.hour;
        if (isGreg) {
            const h24 = hasTime ? toGregorianTime24h(d.hour!, (d.ampm as GregAMPM) || 'AM') : 0;
            return new Date(d.year, d.month - 1, d.day, h24, hasTime ? d.minute || 0 : 0);
        }
        return hasTime
            ? toGregorianDate({ year: d.year, month: d.month, day: d.day, hour: d.hour, minute: d.minute || 0, ampm: (d.ampm as EthAMPM) || 'ቀን' })
            : toGregorianDate(d.year, d.month, d.day);
    };

    const toIsoString = (d: EthDateValue): string => {
        const j = toJsDate(d);
        const p = (n: number) => String(n).padStart(2, '0');
        const date = `${j.getFullYear()}-${p(j.getMonth() + 1)}-${p(j.getDate())}`;
        return showTime && d.hour ? `${date}T${p(j.getHours())}:${p(j.getMinutes())}` : date;
    };

    const formatOutput = (d: EthDateValue | null): EthDateValue | Date | string | null => {
        if (!d) return null;
        if (valueType === 'date') return toJsDate(d);
        if (valueType === 'iso') return toIsoString(d);
        if (emitFormat === 'gregorian') {
            return isGreg ? d : toGregorianValue(d);
        }
        if (emitFormat === 'ethiopian') {
            return isGreg ? toEthiopianValue(d) : d;
        }
        return d;
    };

    // Calculate real-world Today's date in current calendar
    const getTodayValue = (): EthDateValue => {
        const now = new Date();
        if (isGreg) {
            const timeObj = toGregorianTime12h(now.getHours());
            return {
                year: now.getFullYear(),
                month: now.getMonth() + 1,
                day: now.getDate(),
                ...(showTime ? { hour: timeObj.hour, minute: now.getMinutes(), ampm: timeObj.ampm } : {})
            };
        } else {
            const ethDate = toEthiopian(now.getFullYear(), now.getMonth() + 1, now.getDate());
            if (showTime) {
                const ethTime = toEthiopianTime(now.getHours(), now.getMinutes());
                return { ...ethDate, ...ethTime };
            }
            return ethDate;
        }
    };

    const todayValue = getTodayValue();

    // Min & Max date normalization
    const minDateVal = normalizeProp(minDate);
    const maxDateVal = normalizeProp(maxDate);

    const isDateDisabled = (d: EthDateValue): boolean => {
        if (minDateVal && compareEthDates(d, minDateVal) < 0) return true;
        if (maxDateVal && compareEthDates(d, maxDateVal) > 0) return true;
        return false;
    };

    // State initialization
    const initialDate = normalizeProp(value) || todayValue;
    const [currentDate, setCurrentDate] = useState<EthDateValue | null>(value !== undefined ? normalizeProp(value) : initialDate);
    const [tempDate, setTempDate] = useState<EthDateValue | null>(currentDate || initialDate);
    
    const [currentStartDate, setCurrentStartDate] = useState<EthDateValue | null>(normalizeProp(startDate));
    const [currentEndDate, setCurrentEndDate] = useState<EthDateValue | null>(normalizeProp(endDate));
    const [tempStartDate, setTempStartDate] = useState<EthDateValue | null>(currentStartDate);
    const [tempEndDate, setTempEndDate] = useState<EthDateValue | null>(currentEndDate);
    const [hoverDate, setHoverDate] = useState<EthDateValue | null>(null);

    const [viewDate, setViewDate] = useState<EthDateValue>(currentStartDate || currentDate || initialDate);
    const [viewState, setViewState] = useState<ViewState>('date');
    const [yearRangeStart, setYearRangeStart] = useState<number>(Math.floor((currentDate || initialDate).year / 12) * 12);

    // Single Date Formatter
    const formatSingleDateDisplay = (d: EthDateValue | null | undefined): string => {
        if (!d || !d.year || !d.month || !d.day) return '';
        const monthName = monthNames[d.month - 1] || `${d.month}`;

        let timeStr = '';
        if (showTime && d.hour) {
            const mm = (d.minute || 0).toString().padStart(2, '0');
            if (isGreg) {
                timeStr = hourCycle === 24
                    ? ` - ${String(toGregorianTime24h(d.hour, (d.ampm as GregAMPM) || 'AM')).padStart(2, '0')}:${mm}`
                    : ` - ${d.hour}:${mm} ${d.ampm || 'AM'}`;
            } else {
                const greg = toGregorianTime(d.hour, d.minute || 0, (d.ampm as EthAMPM) || 'ቀን');
                const period = periodName(getEthTimePeriod(greg.hour));
                timeStr = ` - ${period} ${d.hour}:${mm}`;
            }
        }
        return `${monthName} ${d.day}, ${d.year}${timeStr}`;
    };

    // Range Formatter
    const formatRangeDisplay = (start: EthDateValue | null, end: EthDateValue | null): string => {
        const s = formatSingleDateDisplay(start);
        const e = formatSingleDateDisplay(end);
        if (s && e) return `${s}  →  ${e}`;
        if (s) return `${s}  →  ...`;
        return '';
    };

    const getFormattedDisplay = (): string => {
        if (selectsRange) {
            return formatRangeDisplay(currentStartDate, currentEndDate);
        }
        return currentDate ? formatSingleDateDisplay(currentDate) : '';
    };

    // Input text state for manual typing
    const [inputDisplayValue, setInputDisplayValue] = useState<string>(getFormattedDisplay());

    // Sync input text when selected date changes externally
    useEffect(() => {
        if (!isUserTypingRef.current) {
            setInputDisplayValue(getFormattedDisplay());
        }
    }, [currentDate, currentStartDate, currentEndDate, selectsRange, isGreg, showTime, lang, weekdayNames, labels]);

    // When the calendar shown changes (by calendarType or the switch), convert the held
    // selection into the new calendar so the same real-world day stays selected. Re-reading
    // `value` instead would be wrong for a plain { year, month, day } object, which carries no
    // hint of which calendar it is in.
    const prevIsGregRef = useRef(isGreg);
    useEffect(() => {
        if (prevIsGregRef.current === isGreg) return;
        prevIsGregRef.current = isGreg;
        const convert = (d: EthDateValue | null): EthDateValue | null =>
            d ? (isGreg ? toGregorianValue(d) : toEthiopianValue(d)) : null;
        setCurrentDate(convert);
        setTempDate(convert);
        setCurrentStartDate(convert);
        setCurrentEndDate(convert);
        setTempStartDate(convert);
        setTempEndDate(convert);
        setViewDate(prev => convert(prev) || prev);
        setHoverDate(null);
        setPeekDate(null);
        setViewState('date');
    }, [isGreg]);

    // External prop synchronization
    useEffect(() => {
        if (value !== undefined) {
            const norm = normalizeProp(value);
            setCurrentDate(norm);
            if (norm) {
                setTempDate(norm);
                setViewDate(norm);
            }
        }
    }, [value]);

    useEffect(() => {
        if (startDate !== undefined) {
            const norm = normalizeProp(startDate);
            setCurrentStartDate(norm);
            setTempStartDate(norm);
            if (norm) setViewDate(norm);
        }
    }, [startDate]);

    useEffect(() => {
        if (endDate !== undefined) {
            const norm = normalizeProp(endDate);
            setCurrentEndDate(norm);
            setTempEndDate(norm);
        }
    }, [endDate]);

    // Click outside handler
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && containerRef.current && !containerRef.current.contains(event.target as Node)) {
                handleSave();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, tempDate, tempStartDate, tempEndDate, isGreg]);

    // The time selectors show 12 : 00 : first-period for a date with no time yet. Saving commits
    // what they show, instead of silently dropping the time.
    const withShownTime = (d: EthDateValue | null): EthDateValue | null =>
        d && showTime && !d.hour ? { ...d, hour: 12, minute: d.minute ?? 0, ampm: d.ampm || activeAMPMs[0] } : d;

    const handleSave = () => {
        if (selectsRange) {
            const start = withShownTime(tempStartDate);
            const end = withShownTime(tempEndDate);
            setCurrentStartDate(start);
            setCurrentEndDate(end);
            if (onChange) onChange([formatOutput(start), formatOutput(end)]);
        } else {
            const d = withShownTime(tempDate);
            setCurrentDate(d);
            if (onChange) onChange(formatOutput(d));
        }
        setIsOpen(false);
    };

    const handleCancel = () => {
        isUserTypingRef.current = false;
        if (selectsRange) {
            setTempStartDate(currentStartDate);
            setTempEndDate(currentEndDate);
            if (currentStartDate) setViewDate(currentStartDate);
        } else {
            setTempDate(currentDate);
            if (currentDate) setViewDate(currentDate);
        }
        setInputDisplayValue(getFormattedDisplay());
        setIsOpen(false);
    };

    const handleClear = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (disabled) return;

        if (selectsRange) {
            setCurrentStartDate(null);
            setCurrentEndDate(null);
            setTempStartDate(null);
            setTempEndDate(null);
            onChange?.([null, null]);
        } else {
            setCurrentDate(null);
            setTempDate(null);
            onChange?.(null);
        }
        setInputDisplayValue('');
        setIsOpen(false);
    };

    const handleJumpToToday = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (disabled) return;
        const today = getTodayValue();
        if (isDateDisabled(today)) return;

        setViewDate(today);
        setYearRangeStart(Math.floor(today.year / 12) * 12);
        setViewState('date');

        if (selectsRange) {
            setTempStartDate(today);
            setTempEndDate(null);
            if (!showActions && !showTime) {
                setCurrentStartDate(today);
                setCurrentEndDate(null);
                onChange?.([formatOutput(today), null]);
            }
        } else {
            setTempDate(today);
            if (!showActions && !showTime) {
                setCurrentDate(today);
                onChange?.(formatOutput(today));
                setIsOpen(false);
            }
        }
    };

    const handlePrevious = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (viewState === 'date') {
            setViewDate(prev => {
                let newMonth = prev.month - 1;
                let newYear = prev.year;
                if (newMonth < 1) {
                    newMonth = isGreg ? 12 : 13;
                    newYear -= 1;
                }
                return { ...prev, month: newMonth, year: newYear };
            });
        } else if (viewState === 'month') {
            setViewDate(prev => ({ ...prev, year: prev.year - 1 }));
        } else if (viewState === 'year') {
            setYearRangeStart(prev => prev - 12);
        }
    };

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (viewState === 'date') {
            setViewDate(prev => {
                let newMonth = prev.month + 1;
                let newYear = prev.year;
                if (newMonth > (isGreg ? 12 : 13)) {
                    newMonth = 1;
                    newYear += 1;
                }
                return { ...prev, month: newMonth, year: newYear };
            });
        } else if (viewState === 'month') {
            setViewDate(prev => ({ ...prev, year: prev.year + 1 }));
        } else if (viewState === 'year') {
            setYearRangeStart(prev => prev + 12);
        }
    };

    const handleDateSelect = (day: number) => {
        const baseDate = selectsRange ? (tempStartDate || tempDate || initialDate) : (tempDate || initialDate);
        const newDate: EthDateValue = { ...baseDate, year: viewDate.year, month: viewDate.month, day };

        if (isDateDisabled(newDate)) return;
        
        if (selectsRange) {
            if (!tempStartDate || (tempStartDate && tempEndDate)) {
                setTempStartDate(newDate);
                setTempEndDate(null);
                if (!showActions && !showTime) {
                    onChange?.([formatOutput(newDate), null]);
                }
            } else {
                if (compareEthDates(newDate, tempStartDate) < 0) {
                    setTempStartDate(newDate);
                    setTempEndDate(null);
                    if (!showActions && !showTime) onChange?.([formatOutput(newDate), null]);
                } else {
                    setTempEndDate(newDate);
                    if (!showActions && !showTime) {
                        setCurrentStartDate(tempStartDate);
                        setCurrentEndDate(newDate);
                        onChange?.([formatOutput(tempStartDate), formatOutput(newDate)]);
                        setIsOpen(false);
                    }
                }
            }
        } else {
            setTempDate(newDate);
            if (!showActions && !showTime) {
                setCurrentDate(newDate);
                onChange?.(formatOutput(newDate));
                setIsOpen(false);
            }
        }
    };

    const handleTimeChange = (field: 'hour' | 'minute' | 'ampm', val: string | number, target: 'start' | 'end' | 'single' = 'single') => {
        // The selects show 12 : 00 : first-period when a date has no time yet. Fill those
        // defaults in, otherwise changing only the minute leaves `hour` unset and the time is dropped.
        const withTime = (d: EthDateValue): EthDateValue => ({
            ...d,
            hour: d.hour || 12,
            minute: d.minute ?? 0,
            ampm: d.ampm || activeAMPMs[0],
            [field]: val,
        });
        if (target === 'start') {
            setTempStartDate(prev => prev ? withTime(prev) : null);
        } else if (target === 'end') {
            setTempEndDate(prev => prev ? withTime(prev) : null);
        } else {
            setTempDate(prev => withTime(prev || initialDate));
        }
    };

    // Manual input typing commit handler
    const commitManualInput = (raw: string) => {
        isUserTypingRef.current = false;
        const trimmed = raw.trim();

        if (!trimmed) {
            if (clearable) {
                handleClear();
            } else {
                setInputDisplayValue(getFormattedDisplay());
            }
            return;
        }

        if (selectsRange) {
            // Split on the arrow, or on a dash surrounded by spaces, so dashes inside
            // ISO dates ("2017-01-01 - 2017-01-05") are not treated as separators.
            const parts = trimmed.split(/\s*→\s*|\s+[-–—]\s+/).map(p => p.trim());
            if (parts.length === 2) {
                const p1 = normalizeDate(parts[0]);
                const p2 = normalizeDate(parts[1]);
                if (p1 && p2 && !isDateDisabled(p1) && !isDateDisabled(p2)) {
                    const [start, end] = compareEthDates(p1, p2) <= 0 ? [p1, p2] : [p2, p1];
                    setCurrentStartDate(start);
                    setCurrentEndDate(end);
                    setTempStartDate(start);
                    setTempEndDate(end);
                    setViewDate(start);
                    onChange?.([formatOutput(start), formatOutput(end)]);
                    setInputDisplayValue(formatRangeDisplay(start, end));
                    return;
                }
            }
            setInputDisplayValue(getFormattedDisplay());
            return;
        }

        const parsed = normalizeDate(trimmed);
        if (parsed && !isDateDisabled(parsed)) {
            if (showTime && currentDate?.hour && !parsed.hour) {
                parsed.hour = currentDate.hour;
                parsed.minute = currentDate.minute;
                parsed.ampm = currentDate.ampm;
            }
            setCurrentDate(parsed);
            setTempDate(parsed);
            setViewDate(parsed);
            onChange?.(formatOutput(parsed));
            setInputDisplayValue(formatSingleDateDisplay(parsed));
        } else {
            setInputDisplayValue(getFormattedDisplay());
        }
    };

    // ── Dual calendar helpers ─────────────────────────────────────────
    // The same day in the calendar that is *not* being shown.
    const toOtherCalendar = (d: { year: number; month: number; day: number }) =>
        isGreg ? toEthiopian(d.year, d.month, d.day) : toGregorian(d.year, d.month, d.day);

    const formatOtherDate = (d: EthDateValue): string => {
        const o = toOtherCalendar(d);
        return `${otherMonthNames[o.month - 1]} ${o.day}, ${o.year}`;
    };

    // e.g. "October – November 2024" for the Ethiopian month being viewed.
    const otherMonthSpan = (): string => {
        const last = isGreg ? getGregDaysInMonth(viewDate.year, viewDate.month) : getDaysInMonth(viewDate.year, viewDate.month);
        const a = toOtherCalendar({ year: viewDate.year, month: viewDate.month, day: 1 });
        const b = toOtherCalendar({ year: viewDate.year, month: viewDate.month, day: last });
        const name = (o: { month: number }) => otherMonthNames[o.month - 1];
        if (a.year === b.year && a.month === b.month) return `${name(a)} ${a.year}`;
        if (a.year === b.year) return `${name(a)} – ${name(b)} ${a.year}`;
        return `${name(a)} ${a.year} – ${name(b)} ${b.year}`;
    };

    const renderCalendarDays = () => {
        const firstDay = isGreg ? getGregFirstDayOfMonth(viewDate.year, viewDate.month) : getFirstDayOfMonth(viewDate.year, viewDate.month);
        const daysInMonth = isGreg ? getGregDaysInMonth(viewDate.year, viewDate.month) : getDaysInMonth(viewDate.year, viewDate.month);
        const days = [];

        // Previous month filler days
        let prevMonth = viewDate.month - 1;
        let prevYear = viewDate.year;
        if (prevMonth < 1) {
            prevMonth = isGreg ? 12 : 13;
            prevYear -= 1;
        }
        const prevMonthDays = isGreg ? getGregDaysInMonth(prevYear, prevMonth) : getDaysInMonth(prevYear, prevMonth);
        
        // Number of filler cells before day 1, counted from the weekStartsOn column.
        const leading = (firstDay - weekStartsOn + 7) % 7;
        for (let i = leading - 1; i >= 0; i--) {
            days.push(<div key={`prev-${i}`} className="eth-dp-day empty">{prevMonthDays - i}</div>);
        }

        // Current month days
        for (let day = 1; day <= daysInMonth; day++) {
            const currentD: EthDateValue = { year: viewDate.year, month: viewDate.month, day };
            let isSelected = false;
            let isInRange = false;
            let isRangeStart = false;
            let isRangeEnd = false;
            let isHoverRange = false;

            if (selectsRange) {
                isRangeStart = !!(tempStartDate && compareEthDates(tempStartDate, currentD) === 0);
                isRangeEnd = !!(tempEndDate && compareEthDates(tempEndDate, currentD) === 0);
                isSelected = isRangeStart || isRangeEnd;
                isInRange = !!(tempStartDate && tempEndDate && compareEthDates(currentD, tempStartDate) > 0 && compareEthDates(currentD, tempEndDate) < 0);
                isHoverRange = !!(tempStartDate && !tempEndDate && hoverDate && compareEthDates(currentD, tempStartDate) > 0 && compareEthDates(currentD, hoverDate) <= 0);
            } else {
                isSelected = !!(tempDate && tempDate.year === viewDate.year && tempDate.month === viewDate.month && tempDate.day === day);
            }

            const isToday = todayValue.year === viewDate.year && todayValue.month === viewDate.month && todayValue.day === day;
            const isDisabled = isDateDisabled(currentD);

            let classes = 'eth-dp-day';
            if (isSelected) classes += ' selected';
            if (isInRange || isHoverRange) classes += ' in-range';
            if (isRangeStart) classes += ' range-start';
            if (isRangeEnd) classes += ' range-end';
            if (isToday) classes += ' is-today';
            if (isDisabled) classes += ' is-disabled';

            const displayDayNumber = (!isGreg && useGeez) ? toGeez(day) : day;
            let altDayNumber: string | number | null = null;
            if (dualCalendar) {
                const other = toOtherCalendar(currentD);
                // useGeez applies to Ethiopian numbers, which are the "other" ones in Gregorian mode.
                altDayNumber = isGreg && useGeez ? toGeez(other.day) : other.day;
            }

            days.push(
                <button
                    key={day}
                    onClick={() => !isDisabled && handleDateSelect(day)}
                    onMouseEnter={() => {
                        if (selectsRange && !tempEndDate) setHoverDate(currentD);
                        if (dualCalendar) setPeekDate(currentD);
                    }}
                    className={classes}
                    type="button"
                    disabled={isDisabled}
                    title={isToday ? text.todayTitle : undefined}
                >
                    {dualCalendar ? (
                        <>
                            <span className="eth-dp-day-num">{displayDayNumber}</span>
                            <span className="eth-dp-day-alt">{altDayNumber}</span>
                        </>
                    ) : displayDayNumber}
                </button>
            );
        }

        let nextMonthDay = 1;
        while (days.length < 42) {
            days.push(<div key={`next-${nextMonthDay}`} className="eth-dp-day empty">{nextMonthDay}</div>);
            nextMonthDay++;
        }

        return days;
    };

    const renderMonths = () => {
        const monthsList = monthNames;
        return (
            <div className="eth-dp-grid-3">
                {monthsList.map((monthName, i) => {
                    const monthNumber = i + 1;
                    const isSelected = viewDate.month === monthNumber;
                    return (
                        <button 
                            key={monthName}
                            type="button"
                            className={`eth-dp-grid-btn ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                                setViewDate(prev => ({ ...prev, month: monthNumber }));
                                setViewState('date');
                            }}
                        >
                            {monthName}
                        </button>
                    );
                })}
            </div>
        );
    };

    const renderYears = () => {
        const years = [];
        for (let i = 0; i < 12; i++) {
            const y = yearRangeStart + i;
            const isSelected = viewDate.year === y;
            years.push(
                <button 
                    key={y}
                    type="button"
                    className={`eth-dp-grid-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                        setViewDate(prev => ({ ...prev, year: y }));
                        setViewState('month');
                    }}
                >
                    {y}
                </button>
            );
        }
        return (
            <div className="eth-dp-grid-3">
                {years}
            </div>
        );
    };

    const activeMonths = monthNames;
    const activeAMPMs = isGreg ? gregAMPMs : ethAMPMs;
    // What the period selector shows; the stored value stays 'ቀን' / 'ማታ' / 'AM' / 'PM'.
    const ampmLabel = (p: string) => (p === 'ቀን' ? text.dayHalf : p === 'ማታ' ? text.nightHalf : p);
    const previewDate = peekDate ?? (selectsRange ? (tempEndDate ?? tempStartDate) : tempDate);

    const hasValue = selectsRange 
        ? Boolean(currentStartDate || currentEndDate)
        : Boolean(currentDate);

    const customStyles = themeVariables(primaryColor, customColors);

    // Hour : minute : period selectors for one date. With hourCycle 24 (Gregorian only) a single
    // 00–23 hour select replaces hour + AM/PM; the value is still stored as 12h + ampm.
    const use24h = isGreg && hourCycle === 24;
    const pad2 = (n: number) => n.toString().padStart(2, '0');
    const renderTimeInputs = (d: EthDateValue | null, target: 'single' | 'start' | 'end', isDisabled: boolean) => {
        const ampm = (d?.ampm as string) || activeAMPMs[0];
        return (
            <div className={`eth-dp-time-inputs${use24h ? ' is-24h' : ''}${target === 'single' ? '' : ' range-inputs'}`}>
                {use24h ? (
                    <select
                        className="eth-dp-select"
                        value={toGregorianTime24h(d?.hour || 12, ampm as GregAMPM)}
                        onChange={(e) => {
                            const t = toGregorianTime12h(parseInt(e.target.value));
                            handleTimeChange('hour', t.hour, target);
                            handleTimeChange('ampm', t.ampm, target);
                        }}
                        disabled={isDisabled}
                    >
                        {Array.from({ length: 24 }, (_, i) => i).map(h => (
                            <option key={h} value={h}>{pad2(h)}</option>
                        ))}
                    </select>
                ) : (
                    <select
                        className="eth-dp-select"
                        value={d?.hour || 12}
                        onChange={(e) => handleTimeChange('hour', parseInt(e.target.value), target)}
                        disabled={isDisabled}
                    >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                            <option key={h} value={h}>{pad2(h)}</option>
                        ))}
                    </select>
                )}
                <span className="eth-dp-time-colon">:</span>
                <select
                    className="eth-dp-select"
                    value={d?.minute || 0}
                    onChange={(e) => handleTimeChange('minute', parseInt(e.target.value), target)}
                    disabled={isDisabled}
                >
                    {Array.from({ length: 60 }, (_, i) => i).map(m => (
                        <option key={m} value={m}>{pad2(m)}</option>
                    ))}
                </select>
                {!use24h && (
                    <div className={`eth-dp-segment eth-dp-period${isDisabled ? ' is-disabled' : ''}`} role="group">
                        {activeAMPMs.map(p => (
                            <button
                                key={p}
                                type="button"
                                className={`eth-dp-segment-btn${p === ampm ? ' is-active' : ''}`}
                                aria-pressed={p === ampm}
                                disabled={isDisabled}
                                onClick={() => handleTimeChange('ampm', p, target)}
                            >
                                {ampmLabel(p)}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const switchCalendar = (next: 'ethiopian' | 'gregorian') => {
        if (next === (isGreg ? 'gregorian' : 'ethiopian')) return;
        // Keep the time on screen (12:00 until one is picked), not just the day.
        setTempDate(withShownTime);
        setTempStartDate(withShownTime);
        setTempEndDate(withShownTime);
        setShownCalendar(next);
        onCalendarTypeChange?.(next);
    };

    const renderCalendarSwitch = () => (
        <div className="eth-dp-segment eth-dp-calendar-switch" role="group">
            {(['ethiopian', 'gregorian'] as const).map(c => {
                const active = (c === 'gregorian') === isGreg;
                return (
                    <button
                        key={c}
                        type="button"
                        className={`eth-dp-segment-btn${active ? ' is-active' : ''}`}
                        aria-pressed={active}
                        onClick={() => switchCalendar(c)}
                    >
                        {c === 'gregorian' ? text.gregorianCalendar : text.ethiopianCalendar}
                    </button>
                );
            })}
        </div>
    );

    const togglePopup = () => {
        if (disabled) return;
        if (!isOpen) {
            if (inputRef.current) {
                const rect = inputRef.current.getBoundingClientRect();
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                
                if (spaceBelow < (showCalendarSwitch ? 424 : 380) && spaceAbove > spaceBelow) {
                    setPopupPosition('top');
                } else {
                    setPopupPosition('bottom');
                }
            }

            if (selectsRange) {
                setTempStartDate(currentStartDate);
                setTempEndDate(currentEndDate);
                const target = currentStartDate || currentDate || initialDate;
                setViewDate(target);
                setYearRangeStart(Math.floor(target.year / 12) * 12);
            } else {
                setTempDate(currentDate);
                const target = currentDate || initialDate;
                setViewDate(target);
                setYearRangeStart(Math.floor(target.year / 12) * 12);
            }
            setViewState('date');
        }
        setIsOpen(!isOpen);
    };

    return (
        <div 
            className={`eth-dp-container eth-dp-theme-${theme} eth-dp-size-${size} ${dualCalendar ? 'eth-dp-dual' : ''} ${disabled ? 'is-disabled' : ''} ${className}`} 
            ref={containerRef}
            style={Object.keys(customStyles).length > 0 ? customStyles : undefined}
        >
            <div className="eth-dp-input-wrapper">
                <input 
                    ref={inputRef}
                    type="text"
                    name={name}
                    id={id}
                    readOnly={!allowManualInput || readOnly || disabled}
                    disabled={disabled}
                    className={`eth-dp-input ${inputClassName}`}
                    placeholder={placeholder ?? text.placeholder}
                    value={inputDisplayValue}
                    onChange={(e) => {
                        if (allowManualInput && !readOnly && !disabled) {
                            isUserTypingRef.current = true;
                            setInputDisplayValue(e.target.value);
                        }
                    }}
                    onFocus={(e) => {
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        // Only re-parse when the user actually typed. Otherwise every blur
                        // (e.g. clicking into the popup) re-emitted the current value through onChange.
                        if (allowManualInput && !readOnly && !disabled && isUserTypingRef.current) {
                            commitManualInput(inputDisplayValue);
                        }
                        onBlur?.(e);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            if (allowManualInput && !readOnly && !disabled && isUserTypingRef.current) {
                                commitManualInput(inputDisplayValue);
                            }
                            setIsOpen(false);
                        } else if (e.key === 'Escape') {
                            handleCancel();
                        }
                    }}
                    onClick={() => {
                        if (!isOpen) {
                            togglePopup();
                        }
                    }}
                />

                <div className="eth-dp-input-actions">
                    {clearable && hasValue && !disabled && (
                        <button 
                            type="button" 
                            className="eth-dp-clear-btn" 
                            onClick={handleClear} 
                            title={text.clear}
                        >
                            <X size={15} />
                        </button>
                    )}

                    {showCalendarIcon && (
                        <button 
                            type="button" 
                            className="eth-dp-calendar-btn" 
                            onClick={togglePopup}
                            disabled={disabled}
                            title={text.openCalendar}
                        >
                            <CalendarIcon size={16} />
                        </button>
                    )}
                </div>
            </div>

            {isOpen && !disabled && (
                <div 
                    className={`eth-dp-popup ${popupClassName}`}
                    style={{
                        ...(popupPosition === 'top' ? { top: 'auto', bottom: 'calc(100% + 8px)' } : { top: 'calc(100% + 8px)', bottom: 'auto' })
                    }}
                >
                    <div className="eth-dp-header">
                        <div className="eth-dp-header-left">
                            {viewState === 'date' && (
                                <>
                                    <button 
                                        type="button" 
                                        className="eth-dp-header-pill" 
                                        onClick={() => setViewState('month')}
                                    >
                                        {activeMonths[viewDate.month - 1]}
                                    </button>
                                    <button 
                                        type="button" 
                                        className="eth-dp-header-pill" 
                                        onClick={() => {
                                            setYearRangeStart(Math.floor(viewDate.year / 12) * 12);
                                            setViewState('year');
                                        }}
                                    >
                                        {viewDate.year}
                                    </button>
                                </>
                            )}
                            {viewState === 'month' && (
                                <button 
                                    type="button" 
                                    className="eth-dp-header-pill" 
                                    onClick={() => {
                                        setYearRangeStart(Math.floor(viewDate.year / 12) * 12);
                                        setViewState('year');
                                    }}
                                >
                                    {viewDate.year}
                                </button>
                            )}
                            {viewState === 'year' && (
                                <span className="eth-dp-header-range">
                                    {yearRangeStart} - {yearRangeStart + 11}
                                </span>
                            )}
                        </div>

                        <div className="eth-dp-header-right">
                            <button type="button" onClick={handlePrevious} className="eth-dp-icon-btn" title={text.previous}>
                                <ChevronLeft size={18} strokeWidth={2.2} />
                            </button>
                            <button type="button" onClick={handleNext} className="eth-dp-icon-btn" title={text.next}>
                                <ChevronRight size={18} strokeWidth={2.2} />
                            </button>
                        </div>
                    </div>

                    <div className="eth-dp-body">
                        {showCalendarSwitch && renderCalendarSwitch()}
                        {viewState === 'date' && (
                            <>
                                {dualCalendar && (
                                    <div className="eth-dp-header-alt">{otherMonthSpan()}</div>
                                )}
                                <div className="eth-dp-weekdays">
                                    {[...weekdayHeaders.slice(weekStartsOn), ...weekdayHeaders.slice(0, weekStartsOn)].map((day, i) => (
                                        <div key={i} className="eth-dp-weekday">{day}</div>
                                    ))}
                                </div>
                                <div className="eth-dp-days-grid" onMouseLeave={() => setPeekDate(null)}>
                                    {renderCalendarDays()}
                                </div>
                                {dualCalendar && (
                                    <div className="eth-dp-dual-preview" aria-live="polite">
                                        {previewDate ? (
                                            <>
                                                <span className="eth-dp-dual-tag">{text.otherCalendar}</span>
                                                <span>{formatOtherDate(previewDate)}</span>
                                            </>
                                        ) : <span>&nbsp;</span>}
                                    </div>
                                )}
                            </>
                        )}

                        {viewState === 'month' && renderMonths()}
                        {viewState === 'year' && renderYears()}
                    </div>
                    
                    {showTime && viewState === 'date' && (
                        <div className="eth-dp-time-section">
                            {!selectsRange ? (
                                renderTimeInputs(tempDate, 'single', false)
                            ) : (
                                <div className="eth-dp-range-time-wrapper">
                                    <div className="eth-dp-range-time-row">
                                        <span className="eth-dp-range-time-label">{text.rangeStart}</span>
                                        {renderTimeInputs(tempStartDate, 'start', !tempStartDate)}
                                    </div>
                                    <div className="eth-dp-range-time-row">
                                        <span className="eth-dp-range-time-label">{text.rangeEnd}</span>
                                        {renderTimeInputs(tempEndDate, 'end', !tempEndDate)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="eth-dp-actions">
                        <div className="eth-dp-actions-left">
                            {showTodayButton && (
                                <button 
                                    type="button" 
                                    className="eth-dp-today-btn" 
                                    onClick={handleJumpToToday}
                                >
                                    {text.today}
                                </button>
                            )}
                        </div>

                        {showActions && (
                            <div className="eth-dp-actions-right">
                                <button type="button" className="eth-dp-cancel-btn" onClick={handleCancel}>
                                    {text.cancel}
                                </button>
                                <button type="button" className="eth-dp-save-btn" onClick={handleSave}>
                                    {text.save}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
