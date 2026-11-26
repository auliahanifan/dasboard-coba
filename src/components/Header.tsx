import {
  Calendar,
  FileSpreadsheet,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Wallet,
} from 'lucide-react';
import {
  PERIOD_LABELS,
  type AppMode,
  type DateRange,
  type PeriodPreset,
} from '../types/transaction';

interface HeaderProps {
  mode: AppMode;
  sheetName: string;
  period: PeriodPreset;
  customRange: DateRange;
  theme: 'light' | 'dark';
  isRefreshing: boolean;
  onPeriodChange: (period: PeriodPreset) => void;
  onCustomRangeChange: (range: DateRange) => void;
  onRefresh: () => void;
  onToggleTheme: () => void;
  onOpenAdd: () => void;
  onOpenSetup: () => void;
}

export function Header({
  mode,
  sheetName,
  period,
  customRange,
  theme,
  isRefreshing,
  onPeriodChange,
  onCustomRangeChange,
  onRefresh,
  onToggleTheme,
  onOpenAdd,
  onOpenSetup,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  ArusKas
                </h1>
                <button
                  type="button"
                  onClick={onOpenSetup}
                  title="Klik untuk melihat panduan koneksi Google Sheets"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition ${
                    mode === 'sheets'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                      : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      mode === 'sheets' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {mode === 'sheets'
                    ? `Google Sheets (${sheetName})`
                    : 'Mode Demo'}
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monitoring Pemasukan &amp; Pengeluaran Real-Time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label="Ubah tema"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800/80">
            <Calendar className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <select
              value={period}
              onChange={(e) => onPeriodChange(e.target.value as PeriodPreset)}
              aria-label="Filter periode"
              className="bg-transparent text-xs font-medium text-slate-700 outline-none dark:text-slate-200"
            >
              {(Object.keys(PERIOD_LABELS) as PeriodPreset[]).map((key) => (
                <option
                  key={key}
                  value={key}
                  className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                >
                  {PERIOD_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {period === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customRange.start}
                onChange={(e) =>
                  onCustomRangeChange({ ...customRange, start: e.target.value })
                }
                aria-label="Tanggal mulai"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
              <span className="text-xs text-slate-400">s/d</span>
              <input
                type="date"
                value={customRange.end}
                onChange={(e) =>
                  onCustomRangeChange({ ...customRange, end: e.target.value })
                }
                aria-label="Tanggal selesai"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Sinkronkan ulang data"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Sinkronkan</span>
          </button>

          <button
            type="button"
            onClick={onOpenSetup}
            title="Panduan Setup Google Sheets"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Setup Sheets</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 lg:inline-flex"
            aria-label="Ubah tema"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="hidden h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 lg:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Tambah Transaksi
          </button>
        </div>
      </div>
    </header>
  );
}
