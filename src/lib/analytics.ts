import type {
  DateRange,
  PeriodPreset,
  Transaction,
  TransactionType,
} from '../types/transaction';
import { formatMonthYearID, formatShortDayID, toIsoDate } from './format';

export interface KpiSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  profitMargin: number | null;
  incomeGrowth: number | null;
  expenseGrowth: number | null;
  profitGrowth: number | null;
  txCount: number;
  incomeCount: number;
  expenseCount: number;
}

export interface TrendPoint {
  key: string;
  label: string;
  pemasukan: number;
  pengeluaran: number;
  profit: number;
}

export interface CategorySlice {
  kategori: string;
  total: number;
  percentage: number;
  count: number;
  color: string;
}

const CATEGORY_COLORS = [
  '#10b981', // emerald
  '#6366f1', // indigo
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#8b5cf6', // violet
  '#f97316', // orange
  '#64748b', // slate
];

export function resolvePeriodRange(
  preset: PeriodPreset,
  customRange: DateRange,
  now = new Date()
): { current: DateRange | null; previous: DateRange | null } {
  const year = now.getFullYear();
  const month = now.getMonth();

  if (preset === 'all') {
    return { current: null, previous: null };
  }

  if (preset === 'this_month') {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    const prevStart = new Date(year, month - 1, 1);
    const prevEnd = new Date(year, month, 0);
    return {
      current: { start: toIsoDate(start), end: toIsoDate(end) },
      previous: { start: toIsoDate(prevStart), end: toIsoDate(prevEnd) },
    };
  }

  if (preset === 'last_month') {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);
    const prevStart = new Date(year, month - 2, 1);
    const prevEnd = new Date(year, month - 1, 0);
    return {
      current: { start: toIsoDate(start), end: toIsoDate(end) },
      previous: { start: toIsoDate(prevStart), end: toIsoDate(prevEnd) },
    };
  }

  if (preset === 'last_90_days') {
    const end = new Date(year, month, now.getDate());
    const start = new Date(end);
    start.setDate(start.getDate() - 89);

    const prevEnd = new Date(start);
    prevEnd.setDate(prevEnd.getDate() - 1);
    const prevStart = new Date(prevEnd);
    prevStart.setDate(prevStart.getDate() - 89);

    return {
      current: { start: toIsoDate(start), end: toIsoDate(end) },
      previous: { start: toIsoDate(prevStart), end: toIsoDate(prevEnd) },
    };
  }

  if (preset === 'this_year') {
    return {
      current: { start: `${year}-01-01`, end: `${year}-12-31` },
      previous: { start: `${year - 1}-01-01`, end: `${year - 1}-12-31` },
    };
  }

  // custom
  const start = customRange.start || '';
  const end = customRange.end || '';
  if (!start || !end) {
    return { current: null, previous: null };
  }

  const normalizedStart = start <= end ? start : end;
  const normalizedEnd = start <= end ? end : start;

  const startMs = new Date(`${normalizedStart}T00:00:00`).getTime();
  const endMs = new Date(`${normalizedEnd}T00:00:00`).getTime();
  const spanDays = Math.max(1, Math.round((endMs - startMs) / 86_400_000) + 1);

  const prevEndDate = new Date(startMs - 86_400_000);
  const prevStartDate = new Date(prevEndDate.getTime() - (spanDays - 1) * 86_400_000);

  return {
    current: { start: normalizedStart, end: normalizedEnd },
    previous: { start: toIsoDate(prevStartDate), end: toIsoDate(prevEndDate) },
  };
}

export function filterTransactionsByRange(
  transactions: Transaction[],
  range: DateRange | null
): Transaction[] {
  if (!range) return transactions;
  return transactions.filter(
    (tx) => tx.tanggal >= range.start && tx.tanggal <= range.end
  );
}

function calcGrowth(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function computeKpis(
  currentTxs: Transaction[],
  previousTxs: Transaction[],
  hasPreviousPeriod: boolean
): KpiSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const tx of currentTxs) {
    if (tx.tipe === 'Pemasukan') {
      totalIncome += tx.nominal;
      incomeCount += 1;
    } else {
      totalExpense += tx.nominal;
      expenseCount += 1;
    }
  }

  const netProfit = totalIncome - totalExpense;
  const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : null;

  let prevIncome = 0;
  let prevExpense = 0;
  if (hasPreviousPeriod) {
    for (const tx of previousTxs) {
      if (tx.tipe === 'Pemasukan') prevIncome += tx.nominal;
      else prevExpense += tx.nominal;
    }
  }
  const prevProfit = prevIncome - prevExpense;

  return {
    totalIncome,
    totalExpense,
    netProfit,
    profitMargin,
    incomeGrowth: hasPreviousPeriod ? calcGrowth(totalIncome, prevIncome) : null,
    expenseGrowth: hasPreviousPeriod ? calcGrowth(totalExpense, prevExpense) : null,
    profitGrowth: hasPreviousPeriod ? calcGrowth(netProfit, prevProfit) : null,
    txCount: currentTxs.length,
    incomeCount,
    expenseCount,
  };
}

export function computeTrendSeries(
  transactions: Transaction[],
  granularity: 'daily' | 'monthly'
): TrendPoint[] {
  const map = new Map<string, { pemasukan: number; pengeluaran: number }>();

  for (const tx of transactions) {
    const key = granularity === 'monthly' ? tx.tanggal.slice(0, 7) : tx.tanggal;
    const entry = map.get(key) ?? { pemasukan: 0, pengeluaran: 0 };
    if (tx.tipe === 'Pemasukan') {
      entry.pemasukan += tx.nominal;
    } else {
      entry.pengeluaran += tx.nominal;
    }
    map.set(key, entry);
  }

  const sortedKeys = Array.from(map.keys()).sort();

  return sortedKeys.map((key) => {
    const entry = map.get(key)!;
    return {
      key,
      label:
        granularity === 'monthly'
          ? formatMonthYearID(key)
          : formatShortDayID(key),
      pemasukan: entry.pemasukan,
      pengeluaran: entry.pengeluaran,
      profit: entry.pemasukan - entry.pengeluaran,
    };
  });
}

export function computeCategoryBreakdown(
  transactions: Transaction[],
  tipe: TransactionType
): CategorySlice[] {
  const filtered = transactions.filter((tx) => tx.tipe === tipe);
  const grouped = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const tx of filtered) {
    grandTotal += tx.nominal;
    const prev = grouped.get(tx.kategori) ?? { total: 0, count: 0 };
    prev.total += tx.nominal;
    prev.count += 1;
    grouped.set(tx.kategori, prev);
  }

  const sorted = Array.from(grouped.entries()).sort(
    (a, b) => b[1].total - a[1].total
  );

  return sorted.map(([kategori, stats], index) => ({
    kategori,
    total: stats.total,
    percentage: grandTotal > 0 ? (stats.total / grandTotal) * 100 : 0,
    count: stats.count,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));
}
