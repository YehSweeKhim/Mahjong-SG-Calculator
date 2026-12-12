import { WithChinese } from '@/components/WithChinese';
import { TipIcon } from '@/components/icons';
import { GoButton, type Action } from '@/components/GoButton';

/** Advice, not a rule: in the Guide's gold, with a bulb, so it is easy to spot or to skip */
export function TipBox({ tips, action }: { tips: readonly string[]; action?: Action }) {
  const [first, ...more] = tips;
  return (
    <div
      role="note"
      className="mt-2.5 flex gap-2 rounded-r-box bg-note py-2.5 pr-3 pl-2.5 text-small leading-[1.45] text-note-foreground [border-left:4px_solid_var(--note-bar)]"
    >
      <span className="flex shrink-0 text-note-icon">
        <TipIcon />
      </span>
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        {more.length === 0 ? (
          <p>
            <strong className="font-bold">Tip:</strong> <WithChinese>{first ?? ''}</WithChinese>
          </p>
        ) : (
          <>
            <strong className="font-bold">Tips</strong>
            <ul className="m-0 flex list-disc flex-col gap-1.5 pl-4">
              {tips.map((tip) => (
                <li key={tip}>
                  <WithChinese>{tip}</WithChinese>
                </li>
              ))}
            </ul>
          </>
        )}
        {action && <GoButton {...action} />}
      </div>
    </div>
  );
}
