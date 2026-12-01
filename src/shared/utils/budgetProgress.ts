import {
  groupBalance,
  groupStatus,
  type GroupBalance,
  type GroupBucket,
  type GroupStatus,
} from '@/domain/entities';

type NearLimit = 'above' | 'below' | null;

export interface BudgetProgress {
  balance: GroupBalance;
  state: GroupStatus;
  percent: number | null;
  nearLimit: NearLimit;
  width: number;
}

function nearLimitOf(percent: number, { allocated, spent }: GroupBucket): NearLimit {
  if (percent !== 100 || spent === allocated) return null;
  return spent > allocated ? 'above' : 'below';
}

export function budgetProgress(bucket: GroupBucket): BudgetProgress {
  const balance = groupBalance(bucket);
  const state = groupStatus(bucket);
  const { allocated, spent } = bucket;
  if (allocated <= 0) {
    const hasSpending = spent > 0;
    return {
      balance,
      state,
      percent: hasSpending ? null : 0,
      nearLimit: null,
      width: hasSpending ? 100 : 0,
    };
  }

  const used = (spent / allocated) * 100;
  const percent = Math.round(used);
  return {
    balance,
    state,
    percent,
    nearLimit: nearLimitOf(percent, bucket),
    width: Math.min(100, used),
  };
}
