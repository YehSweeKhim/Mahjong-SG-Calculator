import { discardShares, MIN_TAI, stakesAt, type TableSettings } from '@/rules';
import { formatStake, stakesLabel } from '@/lib/money';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { INSET, INSET_TABLE } from '@/lib/surfaces';
import { HINT, ITEM_TITLE } from '@/lib/typography';

interface Props {
  settings: TableSettings;
}

/**
 * "What you pay the winner": one row per tai, one column per way the hand can end, each cell what
 * *you* hand over. Sits inside Stakes so a change of stakes or tai limit shows its effect right there.
 * The columns lead with what happened and name the table's word for it underneath (Zi Mo, shooter).
 */
export function PayoutTable({ settings }: Props) {
  const shooterPaysAll = settings.houseRules.shooterPay;
  const rows = Array.from({ length: settings.maxTai - MIN_TAI + 1 }, (_, i) => MIN_TAI + i);
  const stakes = stakesLabel(settings);

  const head =
    'align-bottom text-caption leading-[1.25] font-bold whitespace-normal text-balance [&>span]:block [&>span]:text-caption [&>span]:font-medium [&>span]:text-subtle-foreground';
  const key = 'text-destructive';
  return (
    <div className={`mt-4 ${INSET} ${INSET_TABLE}`}>
      <h3 className={ITEM_TITLE}>What you pay the winner</h3>
      <p className={`mt-1 ${HINT}`}>
        {shooterPaysAll
          ? 'Whoever throws the winning tile pays for everyone, so the other two pay nothing.'
          : 'Everyone pays, but whoever threw the winning tile pays more.'}
      </p>
      <Table className="mt-2">
        <TableCaption>
          What you pay at {stakes}, 1 to {settings.maxTai} tai
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className={head}>
              Tai
            </TableHead>
            <TableHead scope="col" className={head}>
              Winner drew it{' '}
              <span>
                Zi Mo (<span className="chinese-aligned">自摸</span>), each pays
              </span>
            </TableHead>
            <TableHead scope="col" className={cn(head, key)}>
              You threw it <span>{shooterPaysAll ? 'Shooter, pays for all 3' : 'Shooter pays'}</span>
            </TableHead>
            {!shooterPaysAll && (
              <TableHead scope="col" className={head}>
                Someone else threw it <span>You pay</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((tai) => {
            const step = stakesAt(tai, settings);
            const discard = discardShares(step, settings.houseRules);
            const atLimit = tai === settings.maxTai;
            const figure = cn('text-label font-bold', !shooterPaysAll && 'max-phone:text-body');
            return (
              <TableRow key={tai}>
                <TableHead scope="row" className="font-display text-label font-extrabold">
                  {atLimit ? (
                    <>
                      {`${tai} `}
                      <span className="font-ui text-caption font-semibold text-subtle-foreground">and up</span>
                    </>
                  ) : (
                    tai
                  )}
                </TableHead>
                <TableCell className={figure}>{formatStake(step.s)}</TableCell>
                <TableCell className={cn(figure, key, 'font-display font-extrabold')}>{formatStake(discard.shooter)}</TableCell>
                {!shooterPaysAll && <TableCell className={figure}>{formatStake(discard.otherPlayers)}</TableCell>}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
