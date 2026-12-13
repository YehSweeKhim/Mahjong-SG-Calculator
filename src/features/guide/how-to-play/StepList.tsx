import { WithChinese } from '@/components/WithChinese';
import { TakenTile } from '@/features/guide/pictures/TakenTile';
import { cn } from '@/lib/utils';

/** One numbered step, or one case of a rule: what it is called, what to do, and sometimes a picture */
export interface StepItem {
  title: string;
  text: string;
  picture?: string;
}

/**
 * Numbered steps. Where a picture steps through them, `current` is the one it is showing: its number turns solid
 * and it is tinted, so the list reads as the picture's description.
 */
export function StepList({ items, current, className = 'mt-2.5' }: { items: readonly StepItem[]; current?: number; className?: string }) {
  const following = current !== undefined;
  return (
    <ol className={cn('flex list-none flex-col gap-3 p-0', following && 'gap-1', className)}>
      {items.map((item, i) => {
        const now = following && i === current;
        return (
          <li
            className={cn('flex gap-2.5', following && '-mx-2 rounded-box px-2 py-2 transition-colors duration-200', now && 'bg-success/8')}
            key={item.title}
            aria-current={now ? 'step' : undefined}
          >
            <span
              className={cn(
                'mt-px flex size-5 shrink-0 items-center justify-center rounded-full text-caption font-bold tabular-nums',
                now ? 'bg-success text-card' : 'bg-success/12 text-success',
              )}
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <span className="min-w-0">
              <strong className="block text-body leading-[1.35] font-bold text-foreground">
                <WithChinese>{item.title}</WithChinese>
              </strong>
              <span className="block text-body leading-[1.5] text-muted-foreground">
                <WithChinese>{item.text}</WithChinese>
              </span>
              {item.picture && <TakenTile id={item.picture} />}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
