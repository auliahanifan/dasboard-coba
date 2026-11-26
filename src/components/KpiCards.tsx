import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { KpiSummary } from '../lib/analytics';
import { formatIDR, formatPercent } from '../lib/format';

interface KpiCardsProps {
  kpis: KpiSummary;
  periodLabel: string;
}

function GrowthBadge({
  value,
  invertSentiment = false,
}: {
  value: number | null;
  invertSentiment?: boolean;
}) {
  if (value === null) {
    return (
      <span className="text-xs text-slate-400 dark:text-slate-500">
        vs periode sebelumnya: —
      </span>
    );
  }

  const isPositive = value >= 0;
  const isGood = invertSentiment ? !isPositive : isPositive;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
        isGood
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
      }`}
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {formatPercent(value)}
    </span>
  );
}

export function KpiCards({ kpis, periodLabel }: KpiCardsProps) {
  const netPositive = kpis.netProfit >= 0;

  return (
    <section
      aria-label="Ringkasan KPI Keuangan"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Total Pemasukan */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Pemasukan
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ArrowDownLeft className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {formatIDR(kpis.totalIncome)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <GrowthBadge value={kpis.incomeGrowth} />
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {kpis.incomeCount} transaksi
          </span>
        </div>
      </div>

      {/* Total Pengeluaran */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Pengeluaran
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <ArrowUpRight className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {formatIDR(kpis.totalExpense)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <GrowthBadge value={kpis.expenseGrowth} invertSentiment />
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {kpis.expenseCount} transaksi
          </span>
        </div>
      </div>

      {/* Arus Kas Bersih */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Arus Kas Bersih
          </span>
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              netPositive
                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
            }`}
          >
            <Scale className="h-4.5 w-4.5" />
          </div>
        </div>
        <p
          className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${
            netPositive
              ? 'text-slate-900 dark:text-white'
              : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {formatIDR(kpis.netProfit)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <GrowthBadge value={kpis.profitGrowth} />
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            Margin:{' '}
            {kpis.profitMargin !== null
              ? `${kpis.profitMargin.toFixed(1).replace('.', ',')}%`
              : '—'}
          </span>
        </div>
      </div>

      {/* Total Transaksi */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Transaksi
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Receipt className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {kpis.txCount}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Periode: {periodLabel}</span>
          <span className="tabular-nums">
            {kpis.incomeCount} masuk · {kpis.expenseCount} keluar
          </span>
        </div>
      </div>
    </section>
  );
}
