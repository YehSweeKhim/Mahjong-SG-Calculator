import type { ReactNode } from 'react';

/**
 * The round badge an icon sits in beside a card's title, on every page that reads like a document. Quiet, like
 * the suit chips in Add tiles.
 */
export function IconBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground shadow-[inset_0_0_0_1px_var(--line)]">
      {children}
    </span>
  );
}
