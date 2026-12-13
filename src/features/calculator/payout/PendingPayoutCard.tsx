import { WithChinese } from '@/components/WithChinese';
import { MOTION, target } from '@/lib/motionTargets';
import { useId, type ReactNode, type Ref } from 'react';
import { ChevronIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { type InstantPayout, type Note, type TableSettings, guideEntry } from '@/rules';
import { EarnedPayouts } from './EarnedPayouts';
import { PossibleWins } from './PossibleWins';

interface Props {
  /** The table's stakes and tai limit, for what the hand could win */
  settings: TableSettings;
  /** On a phone, whether that is open under the card */
  receiptOpen: boolean;
  onToggleReceipt: () => void;
  tilesToGo: number;
  /** Instant Payouts already earned, which are the player's whether or not the hand wins */
  instant: InstantPayout[];
  /** Nothing tapped in yet, so the card says how to start */
  empty: boolean;
  /** Once the hand is complete but not a win: the Discard / Self-draw switch, since self-drawing may make it one */
  winToggle?: ReactNode;
  /** And the Robbed a gang tick, which may too */
  robbedGang?: ReactNode;
  /** Why a complete hand isn't a win, e.g. it scores 0 tai */
  problem?: string;
  /** One-line notes on how the hand scored, e.g. why it is not ping hu */
  notes?: Note[];
  /** Open the Guide at the rule a note is about */
  onOpenRule: (ruleId: string) => void;
  /** The card's element, so the top bar can tell when it has scrolled out of view */
  cardRef?: Ref<HTMLElement>;
}

/** The payout card while there is nothing to pay: how many tiles to go, or why the hand isn't a win. */
export function PendingPayoutCard({
  settings,
  receiptOpen,
  onToggleReceipt,
  tilesToGo,
  instant,
  empty,
  winToggle,
  robbedGang,
  problem,
  notes = [],
  onOpenRule,
  cardRef,
}: Props) {
  const winsId = useId();
  const coming = tilesToGo > 0;
  return (
    <section
      className={cn('payout-column pending', coming && receiptOpen && 'receipt-open')}
      aria-label="Payout"
      ref={cardRef}
      data-pill-target="payout"
      {...target(MOTION.payout)}
    >
      <div className="payout-card" {...target(MOTION.payoutCard)}>
        {tilesToGo > 0 ? (
          <>
            <p className="payout-amount pending-amount">{tilesToGo} to go</p>
            <p className="payout-headline">
              {empty ? 'Add your 14 tiles to see how much you win.' : 'Add the remaining tiles to see how much you win.'}
            </p>
          </>
        ) : (
          <>
            {winToggle && <div className="payout-meta">{winToggle}</div>}
            <p className="payout-amount pending-amount">Not a win yet</p>
            <p className="payout-headline">
              <WithChinese>{problem ?? ''}</WithChinese>
            </p>
            {robbedGang && <div className="mt-2.5">{robbedGang}</div>}
            {notes.map(({ text, ruleId }) => (
              <p className="payout-subtext" key={text}>
                <WithChinese>{text}</WithChinese>{' '}
                <button
                  type="button"
                  className="cursor-pointer border-0 bg-transparent p-0 text-small font-semibold text-white underline underline-offset-2"
                  aria-label={`See rule: ${guideEntry(ruleId)?.name ?? ruleId}`}
                  onClick={() => onOpenRule(ruleId)}
                >
                  See rule
                </button>
              </p>
            ))}
          </>
        )}
        {instant.length > 0 && <EarnedPayouts instant={instant} />}
        {coming && (
          <button type="button" className="receipt-toggle" aria-expanded={receiptOpen} aria-controls={winsId} onClick={onToggleReceipt}>
            {receiptOpen ? 'Hide what you could win' : 'See what you could win'}
            <ChevronIcon />
          </button>
        )}
      </div>
      {coming && <PossibleWins id={winsId} settings={settings} />}
    </section>
  );
}
