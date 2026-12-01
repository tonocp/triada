import { describe, expect, it } from 'vitest';
import { groupBalance, groupStatus } from './GroupBalance';

describe('groupBalance', () => {
  it.each([
    ['needs', 10000, 7200, 'remaining', 2800],
    ['wants', 10000, 13400, 'excess', 3400],
    ['savings', 5000, 6000, 'extra', 1000],
    ['savings', 0, 2500, 'extra', 2500],
    ['wants', 0, 0, 'remaining', 0],
  ] as const)(
    '%s with %i allocated and %i spent leaves %s %i',
    (group, allocated, spent, kind, amount) => {
      expect(groupBalance({ group, allocated, spent })).toEqual({ kind, amount });
    },
  );
});

describe('groupStatus', () => {
  it.each([
    ['needs', 10000, 7949, 'ok'],
    ['needs', 10000, 7950, 'warn'],
    ['needs', 10000, 8000, 'warn'],
    ['needs', 10000, 10000, 'warn'],
    ['needs', 10000, 10001, 'over'],
    ['wants', 0, 0, 'ok'],
    ['wants', 0, 2500, 'over'],
    ['savings', 5000, 4500, 'ok'],
    ['savings', 5000, 4999, 'ok'],
    ['savings', 5000, 5000, 'met'],
    ['savings', 5000, 6000, 'met'],
    ['savings', 0, 0, 'ok'],
    ['savings', 0, 2500, 'ok'],
  ] as const)('%s with %i allocated and %i spent is %s', (group, allocated, spent, status) => {
    expect(groupStatus({ group, allocated, spent })).toBe(status);
  });
});
