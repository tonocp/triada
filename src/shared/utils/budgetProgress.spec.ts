import { describe, expect, it } from 'vitest';
import { budgetProgress } from './budgetProgress';

describe('budgetProgress', () => {
  it.each([
    ['needs', 7200, 72, null, 72],
    ['needs', 9999, 100, 'below', 99.99],
    ['needs', 10000, 100, null, 100],
    ['needs', 10001, 100, 'above', 100],
    ['needs', 13400, 134, null, 100],
    ['savings', 9960, 100, 'below', 99.6],
    ['savings', 10040, 100, 'above', 100],
    ['savings', 12000, 120, null, 100],
  ] as const)(
    'presents %s with %i cents spent of 100 euros',
    (group, spent, percent, nearLimit, width) => {
      const progress = budgetProgress({ group, allocated: 10000, spent });
      expect(progress).toMatchObject({ percent, nearLimit });
      expect(progress.width).toBeCloseTo(width);
    },
  );

  it.each([
    [0, 0, 0],
    [2500, null, 100],
  ])(
    'only replaces the percentage of an unallocated group with %i spent',
    (spent, percent, width) => {
      expect(budgetProgress({ group: 'wants', allocated: 0, spent })).toMatchObject({
        percent,
        width,
        nearLimit: null,
      });
    },
  );

  it('carries the domain balance and status of the group', () => {
    expect(budgetProgress({ group: 'needs', allocated: 10000, spent: 13400 })).toMatchObject({
      balance: { kind: 'excess', amount: 3400 },
      state: 'over',
    });
  });
});
