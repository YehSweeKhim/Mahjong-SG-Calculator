import { useId } from 'react';
import { calculateQuickPayout, MIN_TAI, type TableSettings, type WinMethod } from '@/rules';
import { formatMoney, stakesLabel } from '@/lib/money';
import { MOTION, target } from '@/lib/motionTargets';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const HEAD = 'text-caption font-bold text-subtle-foreground';

/**
 * Under the card while the hand is still coming: what you would collect for each tai at this table, so you can see
 * whether a bigger hand is worth going for. It sits where Who pays will; on a phone it is opened from the card.
 */
export function PossibleWins({ id, settings }: { id: string; settings: TableSettings }) {
  const titleId = useId();
  const tais = Array.from({ length: settings.maxTai - MIN_TAI + 1 }, (_, i) => MIN_TAI + i);
  const collects = (tai: number, winMethod: WinMethod) =>
    formatMoney(calculateQuickPayout({ tai, winMethod }, settings).winnerCollectsCents);
  return (
    <div className="receipt-card" id={id} {...target(MOTION.receipt)}>
      <h3 className="text-body font-bold" id={titleId}>
        What you could win <span className="font-semibold text-subtle-foreground">at {stakesLabel(settings)}</span>
      </h3>
      <Table className="mt-1.5" aria-labelledby={titleId}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className={HEAD}>
              Tai
            </TableHead>
            <TableHead scope="col" className={`${HEAD} text-right`}>
              By discard
            </TableHead>
            <TableHead scope="col" className={`${HEAD} text-right`}>
              Self-draw
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tais.map((tai) => (
            <TableRow key={tai}>
              <TableHead scope="row" className="font-display text-label font-extrabold">
                {tai}
              </TableHead>
              <TableCell className="text-right text-body font-bold text-success tabular-nums">{collects(tai, 'discard')}</TableCell>
              <TableCell className="text-right text-body font-bold text-success tabular-nums">{collects(tai, 'selfDraw')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
