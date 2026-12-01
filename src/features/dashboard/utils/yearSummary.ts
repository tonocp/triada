import { GROUP_ORDER, type BudgetMonth, type GroupType } from '@/domain/entities';

export interface MonthBucketSummary {
  allocated: number;
  spent: number;
}

export type BucketTotals = MonthBucketSummary & { group: GroupType };

export interface YearMonthSummary {
  month: number;
  year: number;
  hasBudget: boolean;
  monthlyIncome: number;
  buckets: Record<GroupType, MonthBucketSummary>;
}

export interface YearSummary {
  months: YearMonthSummary[];
  totalsByGroup: BucketTotals[];
}

function createEmptyMonthBuckets(): Record<GroupType, MonthBucketSummary> {
  return {
    needs: { allocated: 0, spent: 0 },
    wants: { allocated: 0, spent: 0 },
    savings: { allocated: 0, spent: 0 },
  };
}

export function buildYearSummary(months: Array<BudgetMonth | null>, year: number): YearSummary {
  const monthByNumber = new Map<number, BudgetMonth>();

  for (const month of months) {
    if (month === null) {
      continue;
    }

    if (month.year !== year) {
      continue;
    }

    monthByNumber.set(month.month, month);
  }

  const totals: Record<GroupType, BucketTotals> = {
    needs: { group: 'needs', allocated: 0, spent: 0 },
    wants: { group: 'wants', allocated: 0, spent: 0 },
    savings: { group: 'savings', allocated: 0, spent: 0 },
  };

  const monthSummaries: YearMonthSummary[] = [];

  for (let month = 1; month <= 12; month++) {
    const budgetMonth = monthByNumber.get(month);

    if (!budgetMonth) {
      monthSummaries.push({
        month,
        year,
        hasBudget: false,
        monthlyIncome: 0,
        buckets: createEmptyMonthBuckets(),
      });
      continue;
    }

    const bucketSummaries = createEmptyMonthBuckets();

    for (const allocation of budgetMonth.allocations) {
      const groupTotals = totals[allocation.group];
      if (!groupTotals) continue;

      bucketSummaries[allocation.group] = {
        allocated: allocation.allocated,
        spent: allocation.spent,
      };

      groupTotals.allocated += allocation.allocated;
      groupTotals.spent += allocation.spent;
    }

    monthSummaries.push({
      month,
      year,
      hasBudget: true,
      monthlyIncome: budgetMonth.monthlyIncome,
      buckets: bucketSummaries,
    });
  }

  return {
    months: monthSummaries,
    totalsByGroup: GROUP_ORDER.map((group) => totals[group]),
  };
}
