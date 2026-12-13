import type { WinMethod } from '@/rules';
import { SlidingThumb } from '@/components/SlidingThumb';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface Props {
  value: WinMethod;
  onChange: (value: WinMethod) => void;
}

const OPTIONS: { value: WinMethod; label: string }[] = [
  { value: 'discard', label: 'By discard' },
  { value: 'selfDraw', label: 'Self-draw' },
];

/**
 * Discard / Self-draw: a small switch at the top of the payout card, shown once there is a whole hand to pay
 * for. The line under the amount says who pays, so the options need no explaining.
 */
export function WinToggle({ value, onChange }: Props) {
  return (
    // Pulled left by its own padding (the track's 3 px and the option's), so the word "By discard" lines up with the
    // card's text below, not just the switch's edge
    <div className="-ml-3.25 rounded-full max-tablet:-ml-2.75" data-pill-target="win">
      <RadioGroup
        aria-label="How you won"
        value={value}
        onValueChange={(next) => onChange(next as WinMethod)}
        className="relative inline-flex gap-0.5 rounded-full bg-cream/14 p-0.75 shadow-toggle-ring"
      >
        <SlidingThumb selector="[data-checked]" choice={value} />
        {OPTIONS.map(({ value: v, label }) => (
          <RadioGroupItem
            key={v}
            value={v}
            className="rounded-full border-0 bg-transparent px-2.5 py-1 text-small font-bold whitespace-nowrap text-cream transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold focus-visible:outline-solid data-checked:bg-card data-checked:text-foreground max-tablet:px-2"
          >
            {label}
          </RadioGroupItem>
        ))}
      </RadioGroup>
    </div>
  );
}
