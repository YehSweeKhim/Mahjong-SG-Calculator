import { WithChinese } from '@/components/WithChinese';

/** A receipt line's name with a note under it. */
export function ReceiptName({ name, note }: { name: string; note: string }) {
  return (
    <span className="flex min-w-0 flex-col gap-px">
      <span className="text-body font-bold">
        <WithChinese>{name}</WithChinese>
      </span>
      <span className="text-caption text-subtle-foreground">{note}</span>
    </span>
  );
}
