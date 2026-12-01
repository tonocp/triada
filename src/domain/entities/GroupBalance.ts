import type { GroupType } from './Group';

const WARN_PERCENT = 80;

export interface GroupBucket {
  group: GroupType;
  allocated: number;
  spent: number;
}

export interface GroupBalance {
  kind: 'remaining' | 'excess' | 'extra';
  amount: number;
}

export type GroupStatus = 'ok' | 'warn' | 'over' | 'met';

export function groupBalance({ group, allocated, spent }: GroupBucket): GroupBalance {
  if (spent <= allocated) return { kind: 'remaining', amount: allocated - spent };
  return { kind: group === 'savings' ? 'extra' : 'excess', amount: spent - allocated };
}

export function groupStatus(bucket: GroupBucket): GroupStatus {
  if (groupBalance(bucket).kind === 'excess') return 'over';
  const { group, allocated, spent } = bucket;
  if (group === 'savings') return allocated > 0 && spent >= allocated ? 'met' : 'ok';
  const usedPercent = allocated > 0 ? Math.round((spent / allocated) * 100) : 0;
  return usedPercent >= WARN_PERCENT ? 'warn' : 'ok';
}
