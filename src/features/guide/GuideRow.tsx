import { useRef } from 'react';
import type { GuideEntry, GuideExample } from '@/rules';
import { WithChinese } from '@/components/WithChinese';
import { AlertIcon } from '@/components/icons';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { RED_PACKET, INSET, PANEL } from '@/lib/surfaces';
import { ITEM_TEXT, ITEM_TITLE } from '@/lib/typography';
import { SeeAlso } from './SeeAlso';
import { TipBox } from './TipBox';
import { ExampleTiles } from './pictures/ExampleTiles';
import { MustKnowPicture } from './pictures/MustKnowPicture';
import { hasLabelledTiles, LabelledTiles } from './pictures/LabelledTiles';

const LOAD_BUTTON = `inline-flex h-10 cursor-pointer items-center rounded-full border-0 px-5 py-0 text-body font-bold ${RED_PACKET} transition-[scale,filter] hover:brightness-110 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring`;

interface RowProps {
  entry: GuideEntry;
  highlighted: boolean;
  onToggle: () => void;
  onLoad: (example: GuideExample) => void;
  /** Open another card, from a See also */
  onOpenRule: (ruleId: string) => void;
  /** Its house rule is off at this table, so it won't score */
  switchedOff: boolean;
}

/** One way to win: its card, which opens to how to get it and what else is good to know */
export function GuideRow({ entry, highlighted, onToggle, onLoad, onOpenRule, switchedOff }: RowProps) {
  const { ruleId, name, localTerm, badge, houseRule, mustKnow, summary, howToGet, watchOut, tips, related, example, contrasts } = entry;
  const cases = watchOut.split('\n').filter(Boolean);
  const row = useRef<HTMLDivElement>(null);
  return (
    <AccordionItem
      ref={row}
      value={ruleId}
      data-rule-id={ruleId}
      data-highlighted={highlighted || undefined}
      // The whole card opens and closes it. Its buttons look after themselves, and selecting text is left alone.
      // The keyboard uses the title's button
      onClick={(event) => {
        if ((event.target as Element).closest('button') || window.getSelection()?.toString()) return;
        onToggle();
      }}
      className={`${PANEL} cursor-pointer scroll-mt-20 px-4 py-3.5 transition-shadow duration-300 data-[highlighted=true]:ring-2 data-[highlighted=true]:ring-primary max-tablet:px-3.5`}
    >
      <AccordionTrigger>
        <span className="inline-flex min-w-[68px] shrink-0 justify-center rounded-full bg-primary/10 px-2.5 py-1 text-small font-extrabold text-destructive tabular-nums">
          {badge}
        </span>
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className={ITEM_TITLE}>
            <WithChinese>{name}</WithChinese>
          </span>
          {localTerm && <span className="chinese-aligned chinese-beside-title font-chinese text-body text-foreground">{localTerm}</span>}
          {houseRule && (
            <span className="rounded-full border border-gold px-2 py-px text-caption font-semibold text-note-label">House rule</span>
          )}
        </span>
      </AccordionTrigger>
      {/* What it is, always in view; opening the card is only for the extras */}
      <p className={`mt-2 ${ITEM_TEXT}`}>
        <WithChinese>{summary}</WithChinese>
      </p>
      {switchedOff && (
        // In red and on the closed card, so it is read before anyone counts on the hand or loads it
        <div
          className="mt-2.5 flex items-center gap-2.5 rounded-box bg-primary/8 px-3 py-2.5 text-small leading-[1.45] text-destructive shadow-primary-ring"
          role="note"
        >
          <span className="flex shrink-0">
            <AlertIcon />
          </span>
          <p>
            <strong className="font-extrabold">Off at your table. </strong>
            {name} won’t score until you turn it on in Table settings.
          </p>
        </div>
      )}
      {/* What the rule looks like, straight after what it says: just the tiles it is about, where it has them, or a whole example
          hand where the hand is the point, then the same hand with one thing changed where that is what explains it */}
      {hasLabelledTiles(ruleId) ? (
        <LabelledTiles id={ruleId} />
      ) : (
        example && (
          <div className="mt-2.5">
            <p className="mb-1.5 text-caption font-bold text-muted-foreground">Example hand</p>
            <ExampleTiles example={example} />
            {contrasts?.map(({ label, example: changed }) => (
              <div className="mt-3" key={label}>
                <p className="mb-1.5 text-caption font-bold text-muted-foreground">
                  <WithChinese>{label}</WithChinese>
                </p>
                <ExampleTiles example={changed} />
              </div>
            ))}
          </div>
        )
      )}
      {mustKnow && (
        // Seen before anyone counts on the hand: a gold bar on a faint gold wash, holding the words and the
        // pictures that show what they mean
        <div className="mt-2.5 rounded-r-box bg-note py-2.5 pr-3 pl-2.5 text-small leading-[1.45] text-note-foreground [border-left:4px_solid_var(--note-bar)]">
          <div className="flex min-h-6 items-center gap-2.5">
            <span className="flex shrink-0 text-note-icon">
              <AlertIcon />
            </span>
            <p>
              <strong className="font-extrabold">Important: </strong>
              <WithChinese>{mustKnow}</WithChinese>
            </p>
          </div>
          <MustKnowPicture id={ruleId} />
        </div>
      )}
      <AccordionContent className="pt-3 text-body leading-[1.5]">
        <div className={`flex flex-col gap-2.5 p-3 text-small ${INSET}`}>
          {howToGet && (
            <div>
              <strong className="font-bold">How to get it</strong>
              <p className="mt-0.5 text-muted-foreground">
                <WithChinese>{howToGet}</WithChinese>
              </p>
            </div>
          )}
          <div>
            <strong className="font-bold">Good to know</strong>
            {/* Each case on its own line: bullets when there are several, a plain sentence for one */}
            {cases.length > 1 ? (
              <ul className="mt-0.5 list-disc space-y-0.5 pl-5 text-muted-foreground marker:text-muted-foreground/60">
                {cases.map((line) => (
                  <li key={line}>
                    <WithChinese>{line}</WithChinese>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-0.5 text-muted-foreground">
                <WithChinese>{watchOut}</WithChinese>
              </p>
            )}
          </div>
        </div>
        {/* Read how to get it, then try it: the button comes before the tips, and before See also, which leads away from the card */}
        <div className="mt-3 flex flex-wrap items-center gap-2 empty:hidden">
          {example && (
            <button type="button" className={LOAD_BUTTON} onClick={() => onLoad(example)}>
              Load in calculator
            </button>
          )}
        </div>
        {tips && <TipBox tips={tips} />}
        {related && <SeeAlso links={related} onOpen={onOpenRule} />}
      </AccordionContent>
    </AccordionItem>
  );
}
