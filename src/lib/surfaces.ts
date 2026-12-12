// The surfaces of the design system: the blocks every screen is built from. Corners and shadows come from the palette
// and the theme (rounded-panel, shadow-surface), padding is a step of the spacing scale, and each is defined once here,
// so a panel on Table settings, in How to play and on Quick tai is the same panel. spacing.test.ts refuses a hand-made copy.

/** A panel: the white sheet a screen's content sits on, with the smaller corner a phone's narrow screen suits. Add the padding with it. */
export const PANEL = 'rounded-panel bg-card text-card-foreground shadow-surface max-tablet:rounded-panel-compact';

/** A panel's padding: roomy, and tighter on a phone */
export const PANEL_PADDING = 'p-5 max-tablet:px-3.5 max-tablet:py-4';

/** A recessed block inside a panel: a receipt, a chart, a group of options. Add the padding with it. */
export const INSET = 'rounded-card bg-muted';

/** The padding of a recessed table, tighter below on a phone */
export const INSET_TABLE = 'px-3.5 pt-3.5 pb-1 max-phone:px-2.5 max-phone:pt-3 max-phone:pb-0.5';

/**
 * Made like the red packet payout card: deep red, gold writing and a fine gold edge. For the few things that
 * should stand out as the app's own: Load in calculator, the crash screen's button, and the stakes button while
 * Table settings is open.
 */
export const RED_PACKET =
  'bg-lacquer bg-[linear-gradient(180deg,color-mix(in_srgb,var(--sheen)_20%,transparent),transparent_65%)] text-gold-soft shadow-gold-ring';
