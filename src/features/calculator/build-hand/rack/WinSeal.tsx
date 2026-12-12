import { MOTION, target } from '@/lib/motionTargets';
import { cn } from '@/lib/utils';

/** The 胡 seal on a tile's corner: stamped red on the winning tile, faint on another one under the pointer */
export function WinSeal({ winning }: { winning: boolean }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute -top-2.25 -left-1.25 z-2 inline-flex size-[19px] items-center justify-center rounded-sm bg-primary font-chinese text-caption leading-none font-bold text-cream shadow-seal',
        winning
          ? '[transform:rotate(-8deg)_translateY(-6px)]'
          : '[transform:rotate(-8deg)] bg-subtle-foreground opacity-0 transition-opacity duration-[140ms] group-hover:opacity-60',
      )}
      aria-hidden="true"
      {...(winning ? target(MOTION.winningSeal) : {})}
    >
      胡
    </span>
  );
}
