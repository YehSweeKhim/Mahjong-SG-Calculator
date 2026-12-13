import { INSTANT_KINDS, MIN_TAI, stakesAt, type InstantKind, type TableSettings } from '@/rules';
import { INSET, INSET_TABLE } from '@/lib/surfaces';
import { HINT, ITEM_TITLE } from '@/lib/typography';
import { formatStake } from '@/lib/money';
import { WithChinese } from '@/components/WithChinese';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Props {
  settings: TableSettings;
}

/**
 * "What you collect" for the things that pay at once, whether or not you win: what each payer hands over at the
 * table's stakes. The ratios follow the Singapore sites: on a 1/2 table a Gang and a pair pay 2, a concealed Gang and
 * four flowers of a colour 4 (singaporemahjong.com, singaporemahjongclub.com, sgmahjong.com).
 */
export function InstantPayoutTable({ settings }: Props) {
  const { s: large } = stakesAt(MIN_TAI, settings);
  const { gangDiscarderPays, anYaoDouble } = settings.houseRules;
  const everyone = (cents: number) => `${formatStake(cents)} from each player`;
  // One row for each kind, listed in the order Quick tai offers them. A pair held from the start is a house rule, said in the hint
  const row: Partial<Record<InstantKind, [string, string]>> = {
    exposedGang: ['Gang 杠', gangDiscarderPays ? `${formatStake(3 * large)} from whoever threw the tile` : everyone(large)],
    bonusPayout: ['Animal or flower pair', everyone(large)],
    otherFlowerPair: ['Another seat’s flower pair', `${formatStake(large)} from that player only`],
    concealedGang: ['Concealed Gang 暗杠', everyone(2 * large)],
    bonusSet: ['Four flowers of one colour', everyone(2 * large)],
  };
  const rows = INSTANT_KINDS.map((kind) => row[kind]).filter((cells) => cells !== undefined);
  return (
    <div className={`mt-3 ${INSET} ${INSET_TABLE}`}>
      <h3 className={ITEM_TITLE}>What instant payouts pay you</h3>
      <p className={`mt-1 ${HINT}`}>
        You are paid these right away, even if you don’t win.
        {anYaoDouble &&
          ` If both tiles of an animal or flower pair were in your starting tiles (the tiles you were dealt, before replacing any flowers or animals), that pair pays double.`}
      </p>
      <Table className="mt-2 table-fixed">
        <TableCaption>Instant payouts, and what each payer hands over</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="w-[54%] text-left align-bottom text-caption font-bold">
              You get
            </TableHead>
            <TableHead scope="col" className="text-left align-bottom text-caption font-bold">
              Paid by
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([name, pays]) => (
            <TableRow key={name}>
              <TableCell className="text-left text-body leading-[1.3] font-bold whitespace-normal">
                <WithChinese>{name}</WithChinese>
              </TableCell>
              <TableCell className="text-left text-body leading-[1.3] whitespace-normal">{pays}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
