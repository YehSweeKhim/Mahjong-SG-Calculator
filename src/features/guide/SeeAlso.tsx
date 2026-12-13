import { guideEntry, type GuideLink } from '@/rules';
import { GoButton } from '@/components/GoButton';
import { BookIcon } from '@/components/icons';
import { WithChinese } from '@/components/WithChinese';

/** A card's name for a button, with its Chinese beside it: the card's own term, or the one already in its name */
const named = (entry: { name: string; localTerm?: string }) =>
  /[一-鿿]/.test(entry.name) ? entry.name : [entry.name, entry.localTerm].filter(Boolean).join(' ');

/**
 * Where to look next: the cards a rule is part of, or a step up or down from. Blocked out like a tip, but in green
 * where a tip is gold, so the two can't be mistaken for each other. Each is a button that opens that card wherever it
 * is, in this tab or the other, with a line saying why a reader would want it.
 */
export function SeeAlso({ links, onOpen }: { links: readonly GuideLink[]; onOpen: (ruleId: string) => void }) {
  const shown = links.flatMap((link) => {
    const entry = guideEntry(link.id);
    return entry ? [{ entry, why: link.why }] : [];
  });
  if (shown.length === 0) return null;
  return (
    <div
      role="group"
      aria-label="See also"
      className="mt-2.5 rounded-r-box bg-success/8 py-2.5 pr-3 pl-2.5 text-small leading-[1.45] [border-left:4px_solid_var(--success)]"
    >
      {/* The icon and the heading on one line, with the rows under them from the same left edge: nothing sits empty below the icon */}
      <div className="mb-2 flex items-center gap-2" aria-hidden="true">
        <span className="flex shrink-0 text-success">
          <BookIcon />
        </span>
        <strong className="font-bold text-foreground">See also</strong>
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {shown.map(({ entry, why }) => (
          <li key={entry.ruleId} className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <GoButton label={named(entry)} go={() => onOpen(entry.ruleId)} />
            <span className="min-w-0 text-muted-foreground">
              <WithChinese>{why}</WithChinese>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
