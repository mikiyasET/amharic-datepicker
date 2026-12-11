/**
 * The picker's named themes. `light` is the default look and `dark` its dark
 * version; the other ten are complete styles of their own (shape, type,
 * shadows and header as well as colors), each named in Amharic.
 */
export type PickerTheme =
    | 'light'
    | 'dark'
    | 'abay'
    | 'meskel'
    | 'lelit'
    | 'buna'
    | 'kebero'
    | 'tibeb'
    | 'kelal'
    | 'abeba'
    | 'fidel'
    | 'semay';

export interface PickerThemeInfo {
    /** The value to pass as the `theme` prop. */
    id: PickerTheme;
    /** The theme's name in Amharic (Ge'ez script). */
    name: string;
    /** What the name means in English. */
    meaning: string;
    /** One line on how the theme looks. */
    description: string;
    /** True when the theme has a dark background. */
    dark: boolean;
}

/** Every theme, in display order, with its Amharic name. */
export const PICKER_THEMES: readonly PickerThemeInfo[] = [
    { id: 'light', name: 'ነባሪ', meaning: 'Default', description: 'The original clean teal look.', dark: false },
    { id: 'dark', name: 'ጨለማ', meaning: 'Dark', description: 'The original look on a slate dark background.', dark: true },
    { id: 'abay', name: 'ዓባይ', meaning: 'The Blue Nile', description: 'Deep-blue gradient header, round days, pill buttons, soft depth.', dark: false },
    { id: 'meskel', name: 'መስቀል', meaning: 'Meskel (the golden Adey Abeba daisy)', description: 'Warm gold on cream, rounded-square days, glowing selection.', dark: false },
    { id: 'lelit', name: 'ሌሊት', meaning: 'Night', description: 'Deep indigo dark mode with a violet glow.', dark: true },
    { id: 'buna', name: 'ቡና', meaning: 'Coffee', description: 'Espresso and cream, rounded squares, a cosy card.', dark: false },
    { id: 'kebero', name: 'ከበሮ', meaning: 'Drum', description: 'Loud neo-brutalist: thick ink borders, hard shadows, square cells.', dark: false },
    { id: 'tibeb', name: 'ጥበብ', meaning: 'Tibeb (the woven border of a habesha kemis)', description: 'Green, gold and red woven stripe, serif type, crisp corners.', dark: false },
    { id: 'kelal', name: 'ቀላል', meaning: 'Simple', description: 'Monochrome and quiet: hairlines, no glow, small-caps weekdays.', dark: false },
    { id: 'abeba', name: 'አበባ', meaning: 'Flower', description: 'Playful pink bubbles, extra-round everything.', dark: false },
    { id: 'fidel', name: 'ፊደል', meaning: "Fidel (the Ge'ez script)", description: 'A parchment manuscript: serif type, black and red ink, ringed selection.', dark: false },
    { id: 'semay', name: 'ሰማይ', meaning: 'Sky', description: 'Soft blue sky gradient with airy, glass-like surfaces.', dark: false },
];
