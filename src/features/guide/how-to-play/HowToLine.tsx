import { WithChinese } from '@/components/WithChinese';
import { useEffect, useRef } from 'react';
import type { GuideEntry } from '@/rules';
import { glideTo } from '@/lib/motion';
import { GoButton, type Action } from '@/components/GoButton';
import { LabelledTiles } from '@/features/guide/pictures/LabelledTiles';
import { ITEM_TEXT, ITEM_TITLE } from '@/lib/typography';
import { TableSeats } from '@/features/guide/pictures/TableSeats';
import { TakenTile } from '@/features/guide/pictures/TakenTile';
import { SeeAlso } from '@/features/guide/SeeAlso';
import { TipBox } from '@/features/guide/TipBox';

/** One thing to know, always in view. A See rule link can land on it, which marks it. */
export function HowToLine({
  entry,
  highlighted,
  action,
  onOpenRule,
}: {
  entry: GuideEntry;
  highlighted: boolean;
  action?: Action;
  onOpenRule: (ruleId: string) => void;
}) {
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (highlighted && row.current) glideTo(row.current);
  }, [highlighted]);
  return (
    <li
      ref={row}
      data-rule-id={entry.ruleId}
      data-highlighted={highlighted || undefined}
      className="scroll-mt-20 list-none rounded-none data-[highlighted=true]:rounded-card data-[highlighted=true]:bg-primary/8 data-[highlighted=true]:p-3 data-[highlighted=true]:ring-2 data-[highlighted=true]:ring-primary"
    >
      {entry.callout ? (
        <TipBox tips={[entry.summary]} action={action} />
      ) : (
        <>
          {/* The way there sits right after the heading it belongs to, where it doesn't break up the reading */}
          <span className="mb-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <strong data-pointer-title className={ITEM_TITLE}>
              <WithChinese>{entry.name}</WithChinese>
            </strong>
            {action && <GoButton {...action} />}
          </span>
          {/* A summary with more than one case puts each on its own line */}
          <span data-pointer-text className={`block whitespace-pre-line ${ITEM_TEXT}`}>
            <WithChinese>{entry.summary}</WithChinese>
          </span>
          {entry.ruleId === 'seats-and-turns' ? (
            // The picture first: the steps below it are about what it shows
            <span className="mt-3 mb-1 block">
              <TableSeats />
            </span>
          ) : (
            <LabelledTiles id={entry.ruleId} />
          )}
          {(entry.steps ?? entry.ways) && (
            <ol className="mt-2.5 flex list-none flex-col gap-3 p-0">
              {(entry.steps ?? entry.ways ?? []).map((item, i) => (
                <li className="flex gap-2.5" key={item.title}>
                  <span
                    className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-success/12 text-caption font-bold text-success tabular-nums"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-body leading-[1.35] font-bold text-foreground">
                      <WithChinese>{item.title}</WithChinese>
                    </strong>
                    <span className="block text-body leading-[1.5] text-muted-foreground">{item.text}</span>
                    {'picture' in item && typeof item.picture === 'string' && <TakenTile id={item.picture} />}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {entry.note && (
            // One short line, only where it adds to the card: what a button or a See also covers isn't said again
            <span data-note className="mt-2 block text-small leading-[1.4] text-muted-foreground">
              <strong className="font-bold text-foreground">Good to know: </strong>
              <WithChinese>{entry.note}</WithChinese>
            </span>
          )}
          {entry.tips && <TipBox tips={entry.tips} />}
          {entry.related && <SeeAlso ids={entry.related} onOpen={onOpenRule} />}
        </>
      )}
    </li>
  );
}
