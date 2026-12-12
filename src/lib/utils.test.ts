// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { TEXT_SIZES } from '@/lib/tokens';
import { cn } from './utils';

describe('cn, with the app’s type scale', () => {
  it.each(TEXT_SIZES)('keeps text-%s beside a text colour: a size is not a colour', (size) => {
    expect(cn(`text-${size}`, 'text-muted-foreground')).toBe(`text-${size} text-muted-foreground`);
    expect(cn('text-muted-foreground', `text-${size}`)).toBe(`text-muted-foreground text-${size}`);
  });

  it('lets a later size replace an earlier one, as any later utility does', () => {
    expect(cn('text-body font-bold', 'text-small')).toBe('font-bold text-small');
    expect(cn('text-label', 'max-tablet:text-body', 'text-title')).toBe('max-tablet:text-body text-title');
  });

  it('still lets a later colour replace an earlier colour, and an arbitrary size replace a scale step', () => {
    expect(cn('text-foreground', 'text-muted-foreground')).toBe('text-muted-foreground');
    expect(cn('text-body', 'text-[22px]')).toBe('text-[22px]');
  });

  it('knows the app’s corners, so a later corner replaces an earlier one and does not sit beside it', () => {
    expect(cn('rounded-full', 'rounded-panel-compact')).toBe('rounded-panel-compact');
    expect(cn('rounded-card', 'rounded-box')).toBe('rounded-box');
    expect(cn('rounded-panel', 'max-tablet:rounded-panel-compact', 'rounded-chip')).toBe('max-tablet:rounded-panel-compact rounded-chip');
    expect(cn('rounded-card', 'rounded-r-box')).toBe('rounded-card rounded-r-box');
  });

  it('knows the app’s named shadows, so a later shadow replaces an earlier one', () => {
    expect(cn('shadow-surface', 'shadow-raised')).toBe('shadow-raised');
    expect(cn('shadow-lift', 'enabled:hover:shadow-raised', 'shadow-focus')).toBe('enabled:hover:shadow-raised shadow-focus');
    expect(cn('shadow-raised', 'shadow-foreground/20')).toBe('shadow-raised shadow-foreground/20');
  });
});
