// The text roles of the design system. It has three layers, the same as the colours:
//   palette.css  the raw values: the sizes (--font-size-*) and corners (--border-radius-*)
//   theme.css    turns them into Tailwind classes: text-body, rounded-box, each size carrying its own line height
//   this file    how each kind of text looks, built from those classes, so the same job looks the same on every screen
// typography.test.ts refuses a size or a corner that isn't one of them.

/** An item's title: a card in Ways to win, a pointer in How to play, a table in Table settings: any titled block of text */
export const ITEM_TITLE = 'font-display text-title font-bold tracking-[-0.01em] text-foreground';

/** The text under an item's title: what the item says, quieter than the title so the title stands out */
export const ITEM_TEXT = 'text-body text-muted-foreground';

/** A panel's title: Table settings' panels, and each card in How to play */
export const PANEL_TITLE = 'font-display text-heading font-bold tracking-[-0.015em]';

/** A bold line that heads a group inside a card, a step below an item's title: the parts of the payout receipt */
export const GROUP_TITLE = 'text-body font-bold';

/** Small muted text under a title or between parts: a hint */
export const HINT = 'text-small text-muted-foreground';
