import * as React from 'react';
import { cn } from '@/lib/utils';
import { PANEL, PANEL_PADDING } from '@/lib/surfaces';
import { HINT, PANEL_TITLE } from '@/lib/typography';

/**
 * shadcn/ui's Card, styled as this app's panel: ivory surface, large radius and soft shadow, with
 * tighter padding on phones. Only the pieces the app uses are kept; add CardHeader, CardContent and the
 * rest back with `npx shadcn@latest add card --overwrite` if a screen needs them.
 */
function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card" className={cn('flex flex-col', PANEL, PANEL_PADDING, className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<'h2'>) {
  return <h2 data-slot="card-title" className={cn(PANEL_TITLE, className)} {...props} />;
}

function CardDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="card-description" className={cn(HINT, className)} {...props} />;
}

export { Card, CardTitle, CardDescription };
