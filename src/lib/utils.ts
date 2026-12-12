import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { RADII, SHADOWS, TEXT_SIZES } from '@/lib/tokens';

// tailwind-merge has to be told the app's own token names. Left to guess, it reads text-body as a colour and drops it
// when a text colour follows, and it keeps rounded-full beside rounded-panel-compact, or shadow-raised beside shadow-focus,
// as if they didn't conflict. Where the names come from: lib/tokens.ts, which typography.test.ts checks against theme.css.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: { 'font-size': [{ text: [...TEXT_SIZES] }] },
    theme: { radius: [...RADII], shadow: [...SHADOWS] },
  },
});

/** Joins class names and lets a later Tailwind utility win over an earlier conflicting one (the shadcn helper). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
