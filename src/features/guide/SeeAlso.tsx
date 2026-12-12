import { guideEntry } from '@/rules';
import { GoButton } from '@/components/GoButton';

/** A card's name for a button: without its Chinese, which sits inline and wouldn't line up (see WithChinese) */
const plain = (name: string) => name.replace(/\s*[一-鿿]+/g, '').trim();

/**
 * Where to look next: the cards a rule is part of, or a step up or down from. A button for each, which opens that
 * card wherever it is, in this tab or the other.
 */
export function SeeAlso({ ids, onOpen }: { ids: readonly string[]; onOpen: (ruleId: string) => void }) {
  const entries = ids.map((id) => guideEntry(id)).filter((entry) => entry !== undefined);
  if (entries.length === 0) return null;
  return (
    <div role="group" aria-label="See also" className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
      <span className="text-caption font-bold text-muted-foreground" aria-hidden="true">
        See also
      </span>
      {entries.map((entry) => (
        <GoButton key={entry.ruleId} label={plain(entry.name)} go={() => onOpen(entry.ruleId)} />
      ))}
    </div>
  );
}
