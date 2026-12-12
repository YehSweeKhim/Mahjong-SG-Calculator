import { requireGuideEntry, type GuideEntry } from '@/rules';
import type { Action } from '@/components/GoButton';
import { IconBadge } from '@/components/IconBadge';
import { HowToLine } from './HowToLine';
import { HOW_GROUPS, HOW_TITLE } from './howToPlayContent';
import { Card } from '@/components/ui/card';
import { ITEM_TEXT, ITEM_TITLE } from '@/lib/typography';
import { LabelledTiles } from '@/features/guide/pictures/LabelledTiles';

interface Props {
  focusRuleId?: string;
  actions: Record<string, Action>;
  onOpenRule: (ruleId: string) => void;
}

/** The How to play tab: the rules as plain text, a card for each stage of a game */
export function HowToPlay({ focusRuleId, actions, onOpenRule }: Props) {
  const line = (entry: GuideEntry) => (
    <HowToLine
      key={entry.ruleId}
      entry={entry}
      highlighted={entry.ruleId === focusRuleId}
      action={actions[entry.ruleId]}
      onOpenRule={onOpenRule}
    />
  );
  return (
    <section aria-label="How to play" className="mt-4 flex flex-col gap-3 text-body leading-[1.5]">
      {HOW_GROUPS.map(({ title, Icon, rules }, i) => {
        const entries = rules.map((id) => requireGuideEntry(id));
        // Advice for the whole card sits above everything in it
        const advice = entries.filter((e) => e.callout);
        return (
          <Card key={title}>
            <h2 className={HOW_TITLE}>
              {/* An icon, not a number: the numbers on this tab are steps to follow */}
              <IconBadge>
                <Icon />
              </IconBadge>
              {title}
            </h2>
            {advice.length > 0 && <ul className="mb-3 flex flex-col gap-2.5 p-0">{advice.map(line)}</ul>}
            <ul className="m-0 flex flex-col gap-4 p-0 [&>li+li]:border-t [&>li+li]:border-border [&>li+li]:pt-4">
              {i === 0 && (
                <li className="list-none">
                  <strong data-pointer-title className={ITEM_TITLE}>
                    Your goal
                  </strong>
                  <span className={`mt-1 block ${ITEM_TEXT}`}>
                    Make 4 sets and 1 pair, 14 tiles in all. A set is either three numbers in a row from the same suit (Chi{' '}
                    <span className="chinese-aligned">吃</span>), or three of the same tile (Pong{' '}
                    <span className="chinese-aligned">碰</span>).
                  </span>
                  <LabelledTiles id="goal" />
                </li>
              )}
              {entries.filter((e) => !e.callout).map(line)}
            </ul>
          </Card>
        );
      })}
    </section>
  );
}
