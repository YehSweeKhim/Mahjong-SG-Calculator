import { WithChinese } from '@/components/WithChinese';
import { useRef, useState } from 'react';
import type { GuideEntry } from '@/rules';
import { GoButton, type Action } from '@/components/GoButton';
import { LabelledTiles } from '@/features/guide/pictures/LabelledTiles';
import { ITEM_TEXT, ITEM_TITLE } from '@/lib/typography';
import { DealPicture } from '@/features/guide/pictures/DealPicture';
import { TableSeats } from '@/features/guide/pictures/TableSeats';
import { SeeAlso } from '@/features/guide/SeeAlso';
import { TipBox } from '@/features/guide/TipBox';
import { StepList } from './StepList';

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
  // Which step of the deal the picture is showing, for the one step that has such a picture
  const [dealStep, setDealStep] = useState(0);
  const dealing = entry.ruleId === 'drawing-tiles';
  return (
    <li
      ref={row}
      data-rule-id={entry.ruleId}
      data-highlighted={highlighted || undefined}
      className="relative isolate scroll-mt-20 list-none before:pointer-events-none before:absolute before:-inset-x-2 before:-top-px before:-bottom-4 before:-z-10 before:rounded-card before:bg-primary/8 before:opacity-0 before:ring-2 before:ring-primary before:transition-opacity before:duration-300 before:ring-inset data-[highlighted=true]:before:opacity-100"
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
          ) : dealing ? null : (
            <LabelledTiles id={entry.ruleId} />
          )}
          {dealing ? (
            // The picture and the steps side by side (the steps below it on a phone): the one it shows is marked
            <span className="@container mt-3 mb-1 block">
              <DealPicture step={dealStep} onStep={setDealStep}>
                <StepList items={entry.steps ?? []} current={dealStep} className="mt-0" />
              </DealPicture>
            </span>
          ) : (
            (entry.steps ?? entry.ways) && <StepList items={entry.steps ?? entry.ways ?? []} />
          )}
          {entry.note && (
            // One short line, only where it adds to the card: what a button or a See also covers isn't said again
            <span data-note className="mt-2 block text-small leading-[1.4] text-muted-foreground">
              <strong className="font-bold text-foreground">Good to know: </strong>
              <WithChinese>{entry.note}</WithChinese>
            </span>
          )}
          {entry.tips && <TipBox tips={entry.tips} />}
          {entry.related && <SeeAlso links={entry.related} onOpen={onOpenRule} />}
        </>
      )}
    </li>
  );
}
