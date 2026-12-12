// The names of the design system's tokens, as theme.css defines them. class merging (lib/utils.ts) has to know them:
// left to guess, it reads text-body as a colour and rounded-card as an unknown class, and keeps both of two that conflict.
// typography.test.ts checks these lists against theme.css, so a token added there can't be left out here.

/** The type scale, smallest first: text-caption ... text-heading */
export const TEXT_SIZES = ['caption', 'small', 'body', 'label', 'lead', 'title', 'heading'] as const;

/** The corners: rounded-panel, rounded-card, rounded-box, rounded-chip, and a panel's smaller corner on a phone */
export const RADII = ['panel', 'panel-compact', 'card', 'box', 'chip'] as const;

/** The named shadows: shadow-surface, shadow-raised, ... */
export const SHADOWS = [
  'surface',
  'raised',
  'lift',
  'float',
  'header',
  'focus',
  'tray',
  'rack',
  'seal',
  'stamp',
  'go',
  'primary-ring',
  'gold-ring',
  'toggle-ring',
  'knob',
  'felt',
] as const;
