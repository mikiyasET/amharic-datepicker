import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Clock, X } from 'lucide-react';
import {
    ethAMPMs,
    getEthTimePeriod,
    gregAMPMs,
    toEthiopianTime,
    toGregorianTime,
    toGregorianTime12h,
    toGregorianTime24h,
    type EthAMPM,
    type GregAMPM,
} from 'amharic-datepicker-utils';
import {
    PERIODS_EN,
    TEXT,
    legacyText,
    themeVariables,
    type CustomColors,
    type PickerLabels,
} from './AmharicDatePicker';
import type { PickerTheme } from './themes';

type Time = { hour: number; minute: number };

/** A time of day on the 24-hour clock: `'20:00'`, `{ hour: 20, minute: 0 }`, or a `Date` (its local time). */
export type TimePickerValue = string | { hour: number; minute: number } | Date | null | undefined;

export interface AmharicTimePickerProps {
    value?: TimePickerValue;
    onChange?: (value: string | null) => void; // 'HH:mm' on the 24-hour clock, or null when cleared
    calendarType?: 'ethiopian' | 'gregorian';  // Which clock to show (default: 'ethiopian')
    showCalendarSwitch?: boolean;   // Let the user switch between the two clocks (default: false)
    onCalendarTypeChange?: (calendarType: 'ethiopian' | 'gregorian') => void;
    dualCalendar?: boolean;         // Also show the time on the other clock (default: false)
    hourCycle?: 12 | 24;            // Gregorian clock: AM / PM (default) or 24-hour
    locale?: 'am' | 'en';           // Default: Amharic for the Ethiopian clock, English for Gregorian
    labels?: PickerLabels;
    title?: string;                 // Text over the time in the popup
    placeholder?: string;
    showActions?: boolean;          // Cancel / Save bar (default: true). Without it every change is emitted at once
    clearable?: boolean;            // Show the clear 'X' button (default: false)
    showClockIcon?: boolean;        // Show the clock icon inside the input (default: true)
    theme?: PickerTheme;
    primaryColor?: string;
    customColors?: CustomColors;
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    className?: string;
    inputClassName?: string;
    popupClassName?: string;
    name?: string;                  // HTML form field name; the form gets 'HH:mm'
    id?: string;
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
    onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const toText = (t: Time) => `${pad2(t.hour)}:${pad2(t.minute)}`;

const readTime = (value: TimePickerValue): Time | null => {
    let hour: number, minute: number;
    if (!value) return null;
    if (typeof value === 'string') {
        const m = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/);
        if (!m) return null;
        [hour, minute] = [Number(m[1]), Number(m[2])];
    } else if (value instanceof Date) {
        [hour, minute] = [value.getHours(), value.getMinutes()];
    } else {
        ({ hour, minute } = value);
    }
    return hour >= 0 && hour < 24 && minute >= 0 && minute < 60 ? { hour, minute } : null;
};

/** A column of values that loops. Scroll or drag it, click a value, or use the arrow keys. */
const Wheel: React.FC<{
    label: string;
    items: string[];
    index: number;
    onIndex: (index: number) => void;
}> = ({ label, items, index, onIndex }) => {
    const ref = useRef<HTMLDivElement>(null);
    const shown = useRef(index);
    const settle = useRef<number | undefined>(undefined);
    const n = items.length;
    // Enough copies that a fast fling never reaches an end before the wheel is re-centred.
    const copies = Math.ceil(300 / n) | 1;
    const middle = (copies - 1) / 2;

    const rowHeight = () => (ref.current?.firstElementChild as HTMLElement | null)?.offsetHeight || 1;
    const jump = (row: number) => {
        if (ref.current) ref.current.scrollTop = row * rowHeight();
    };

    useLayoutEffect(() => {
        jump(middle * n + index);
        return () => window.clearTimeout(settle.current);
        // Only on mount: afterwards the wheel itself is what changes the index.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleScroll = () => {
        const el = ref.current;
        if (!el) return;
        const h = rowHeight();
        const row = Math.round(el.scrollTop / h);
        const next = row % n;
        if (next !== shown.current) {
            shown.current = next;
            onIndex(next);
        }
        window.clearTimeout(settle.current);
        settle.current = window.setTimeout(() => {
            const copy = Math.floor(Math.round(el.scrollTop / h) / n);
            if (copy !== middle) el.scrollTop += (middle - copy) * n * h;
        }, 160);
    };

    return (
        <div
            ref={ref}
            className="eth-dp-wheel"
            role="spinbutton"
            tabIndex={0}
            aria-label={label}
            aria-valuenow={Number(items[index])}
            aria-valuetext={items[index]}
            onScroll={handleScroll}
            onKeyDown={(e) => {
                const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
                if (!step || !ref.current) return;
                e.preventDefault();
                jump(Math.round(ref.current.scrollTop / rowHeight()) + step);
                // Scroll events come a frame later; Enter may be pressed before that.
                handleScroll();
            }}
        >
            {Array.from({ length: copies * n }, (_, row) => (
                <div
                    key={row}
                    className="eth-dp-wheel-item"
                    aria-hidden="true"
                    onClick={() => ref.current?.scrollTo({
                        top: row * rowHeight(),
                        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                    })}
                >
                    {items[row % n]}
                </div>
            ))}
        </div>
    );
};

/** Picks only a time, on the Ethiopian or the Gregorian clock. The value is a 24-hour `'HH:mm'` string. */
export const AmharicTimePicker: React.FC<AmharicTimePickerProps> = ({
    value,
    onChange,
    calendarType = 'ethiopian',
    showCalendarSwitch = false,
    onCalendarTypeChange,
    dualCalendar = false,
    hourCycle = 12,
    locale,
    labels,
    title,
    placeholder,
    showActions = true,
    clearable = false,
    showClockIcon = true,
    theme = 'light',
    primaryColor,
    customColors,
    size = 'medium',
    disabled = false,
    className = '',
    inputClassName = '',
    popupClassName = '',
    name,
    id,
    onBlur,
    onFocus,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Works without `value` too, like an uncontrolled input.
    const [ownTime, setOwnTime] = useState<Time | null>(null);
    const current = value === undefined ? ownTime : readTime(value);

    const [isOpen, setIsOpen] = useState(false);
    const [above, setAbove] = useState(false);
    const [draft, setDraft] = useState<Time>({ hour: 0, minute: 0 });
    // Both wheels can move between two renders, so changes build on the latest draft.
    const latest = useRef(draft);

    const [shownCalendar, setShownCalendar] = useState(calendarType);
    const [shownFor, setShownFor] = useState(calendarType);
    if (shownFor !== calendarType) {
        // The app changed calendarType: follow it.
        setShownFor(calendarType);
        setShownCalendar(calendarType);
    }
    const isGreg = (showCalendarSwitch && shownFor === calendarType ? shownCalendar : calendarType) === 'gregorian';
    const use24h = isGreg && hourCycle === 24;

    // ── Text ──────────────────────────────────────────────────────────
    const lang = locale ?? (isGreg ? 'en' : 'am');
    const text = locale ? TEXT[locale] : legacyText(isGreg);
    const pickTime = lang === 'en' ? 'Select time' : 'ሰዓት ይምረጡ';
    const heading = title ?? pickTime;
    const dayHalf = labels?.dayHalf ?? text.dayHalf;
    const nightHalf = labels?.nightHalf ?? text.nightHalf;

    const write = (t: Time, greg: boolean): string => {
        const mm = pad2(t.minute);
        if (greg) {
            if (hourCycle === 24) return toText(t);
            const g = toGregorianTime12h(t.hour);
            return `${g.hour}:${mm} ${g.ampm}`;
        }
        const period = getEthTimePeriod(t.hour);
        const periodText = labels?.periods?.[period] ?? (lang === 'en' ? PERIODS_EN[period] : period);
        return `${periodText} ${toEthiopianTime(t.hour, t.minute).hour}:${mm}`;
    };

    // ── State changes ─────────────────────────────────────────────────
    const emit = (t: Time | null) => {
        setOwnTime(t);
        onChange?.(t && toText(t));
    };

    const change = (part: Partial<Time>) => {
        const next = { ...latest.current, ...part };
        latest.current = next;
        setDraft(next);
        if (!showActions) emit(next);
    };

    // On a 12-hour clock the wheel starts at 12, as the clock does.
    const hourIndex = (t: Time) => (use24h ? t.hour : isGreg ? t.hour % 12 : (t.hour + 6) % 12);
    const halfOf = (t: Time): EthAMPM | GregAMPM =>
        isGreg ? toGregorianTime12h(t.hour).ampm : toEthiopianTime(t.hour, t.minute).ampm;

    const setClock = (index: number, half: EthAMPM | GregAMPM) => {
        const hour12 = index || 12;
        change({
            hour: use24h
                ? index
                : isGreg
                    ? toGregorianTime24h(hour12, half as GregAMPM)
                    : toGregorianTime(hour12, 0, half as EthAMPM).hour,
        });
    };

    const open = () => {
        if (disabled || isOpen) return;
        const now = new Date();
        const start = current ?? { hour: now.getHours(), minute: now.getMinutes() };
        latest.current = start;
        setDraft(start);
        const rect = inputRef.current?.getBoundingClientRect();
        if (rect) {
            const below = window.innerHeight - rect.bottom;
            setAbove(below < (showCalendarSwitch ? 450 : 400) && rect.top > below);
        }
        setIsOpen(true);
    };

    const close = () => {
        setIsOpen(false);
        inputRef.current?.focus();
    };

    const save = () => {
        emit(latest.current);
        close();
    };

    useEffect(() => {
        if (!isOpen) return;
        const onOutside = (e: MouseEvent) => {
            if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', onOutside);
        return () => document.removeEventListener('mousedown', onOutside);
    }, [isOpen]);

    const segment = <T extends string>(
        extraClass: string,
        selected: T,
        options: readonly (readonly [T, string])[],
        onSelect: (v: T) => void,
    ) => (
        <div className={`eth-dp-segment ${extraClass}`} role="group">
            {options.map(([v, optionLabel]) => (
                <button
                    key={v}
                    type="button"
                    className={`eth-dp-segment-btn${v === selected ? ' is-active' : ''}`}
                    aria-pressed={v === selected}
                    onClick={() => v !== selected && onSelect(v)}
                >
                    {optionLabel}
                </button>
            ))}
        </div>
    );

    const styles = themeVariables(primaryColor, customColors);
    const half = halfOf(draft);

    return (
        <div
            ref={containerRef}
            className={`eth-dp-container eth-dp-time-picker eth-dp-theme-${theme} eth-dp-size-${size} ${disabled ? 'is-disabled' : ''} ${className}`}
            style={Object.keys(styles).length > 0 ? styles : undefined}
            onKeyDown={(e) => {
                if (isOpen && e.key === 'Escape') {
                    e.stopPropagation();
                    close();
                }
            }}
        >
            <div className="eth-dp-input-wrapper">
                <input
                    ref={inputRef}
                    type="text"
                    id={id}
                    readOnly
                    disabled={disabled}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    className={`eth-dp-input ${inputClassName}`}
                    placeholder={placeholder ?? (locale ? pickTime : 'ሰዓት ይምረጡ / Select time')}
                    value={current ? write(current, isGreg) : ''}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    onClick={open}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                            e.preventDefault();
                            open();
                        }
                    }}
                />
                {name && <input type="hidden" name={name} value={current ? toText(current) : ''} disabled={disabled} />}

                <div className="eth-dp-input-actions">
                    {clearable && current && !disabled && (
                        <button
                            type="button"
                            className="eth-dp-clear-btn"
                            onClick={() => {
                                setIsOpen(false);
                                emit(null);
                            }}
                            title={labels?.clear ?? (lang === 'en' ? 'Clear time' : 'ሰዓት አጽዳ')}
                        >
                            <X size={15} />
                        </button>
                    )}
                    {showClockIcon && (
                        <button
                            type="button"
                            className="eth-dp-calendar-btn"
                            onClick={() => (isOpen ? close() : open())}
                            disabled={disabled}
                            title={pickTime}
                        >
                            <Clock size={16} />
                        </button>
                    )}
                </div>
            </div>

            {isOpen && !disabled && (
                <div
                    className={`eth-dp-popup ${popupClassName}`}
                    role="dialog"
                    aria-label={heading}
                    style={above ? { top: 'auto', bottom: 'calc(100% + 8px)' } : undefined}
                >
                    <div className="eth-dp-header eth-dp-time-header">
                        <span className="eth-dp-time-title">{heading}</span>
                        <span className="eth-dp-time-value">{write(draft, isGreg)}</span>
                        {dualCalendar && (
                            <span className="eth-dp-time-title">
                                {labels?.otherCalendar ?? (isGreg
                                    ? (lang === 'en' ? 'Ethiopian' : 'ኢትዮጵያ')
                                    : (lang === 'en' ? 'Gregorian' : 'እ.ኤ.አ'))}: {write(draft, !isGreg)}
                            </span>
                        )}
                    </div>

                    <div className="eth-dp-time-body">
                        {showCalendarSwitch && segment(
                            'eth-dp-calendar-switch',
                            isGreg ? 'gregorian' : 'ethiopian',
                            [
                                ['ethiopian', labels?.ethiopianCalendar ?? text.ethiopianCalendar],
                                ['gregorian', labels?.gregorianCalendar ?? text.gregorianCalendar],
                            ],
                            (next) => {
                                setShownCalendar(next);
                                onCalendarTypeChange?.(next);
                            },
                        )}
                        <div
                            className="eth-dp-wheels"
                            dir="ltr"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    if (showActions) save();
                                    else close();
                                }
                            }}
                        >
                            <Wheel
                                // The wheel numbers the hours differently on each clock.
                                key={`${isGreg}-${use24h}`}
                                label={lang === 'en' ? 'Hour' : 'ሰዓት'}
                                items={use24h
                                    ? Array.from({ length: 24 }, (_, h) => pad2(h))
                                    : Array.from({ length: 12 }, (_, h) => String(h || 12))}
                                index={hourIndex(draft)}
                                onIndex={(i) => setClock(i, halfOf(latest.current))}
                            />
                            <span className="eth-dp-wheel-colon">:</span>
                            <Wheel
                                label={lang === 'en' ? 'Minute' : 'ደቂቃ'}
                                items={Array.from({ length: 60 }, (_, m) => pad2(m))}
                                index={draft.minute}
                                onIndex={(minute) => change({ minute })}
                            />
                        </div>
                        {!use24h && segment<EthAMPM | GregAMPM>(
                            'eth-dp-period',
                            half,
                            isGreg
                                ? gregAMPMs.map((p) => [p, p] as const)
                                : ethAMPMs.map((p) => [p, p === 'ቀን' ? dayHalf : nightHalf] as const),
                            (next) => setClock(hourIndex(latest.current), next),
                        )}
                    </div>

                    {showActions && (
                        <div className="eth-dp-actions">
                            <div className="eth-dp-actions-left" />
                            <div className="eth-dp-actions-right">
                                <button type="button" className="eth-dp-cancel-btn" onClick={close}>
                                    {labels?.cancel ?? text.cancel}
                                </button>
                                <button type="button" className="eth-dp-save-btn" onClick={save}>
                                    {labels?.save ?? text.save}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
