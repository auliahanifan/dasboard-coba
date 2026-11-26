import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Info, Loader2 } from 'lucide-react';
import { CashflowChart } from './components/CashflowChart';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { SetupGuideModal } from './components/SetupGuideModal';
import { ToastContainer, type ToastItem } from './components/Toast';
import { TransactionModal } from './components/TransactionModal';
import { TransactionTable } from './components/TransactionTable';
import {
  computeKpis,
  filterTransactionsByRange,
  resolvePeriodRange,
} from './lib/analytics';
import {
  createTransaction,
  deleteTransaction,
  fetchAppConfig,
  listTransactions,
  resetDemoTransactions,
  updateTransaction,
} from './lib/api';
import { toIsoDate, todayIsoDate } from './lib/format';
import {
  PERIOD_LABELS,
  type AppConfig,
  type DateRange,
  type PeriodPreset,
  type Transaction,
  type TransactionInput,
} from './types/transaction';

function getInitialCustomRange(): DateRange {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    start: toIsoDate(start),
    end: todayIsoDate(),
  };
}

export default function App() {
  const [config, setConfig] = useState<AppConfig>({
    mode: 'demo',
    appName: 'ArusKas Dashboard',
    sheetName: 'Transaksi',
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [period, setPeriod] = useState<PeriodPreset>('this_month');
  const [customRange, setCustomRange] = useState<DateRange>(getInitialCustomRange);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (type: ToastItem['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAll = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);
    setLoadError(null);
    try {
      const cfg = await fetchAppConfig();
      setConfig(cfg);
      const list = await listTransactions(cfg.mode);
      setTransactions(list);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal memuat data transaksi.';
      setLoadError(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  function handleToggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('aruskas_theme', next);
    } catch {
      // ignore
    }
  }

  const { currentTxs, previousTxs, hasPreviousPeriod } = useMemo(() => {
    const resolved = resolvePeriodRange(period, customRange);
    const current = filterTransactionsByRange(transactions, resolved.current);
    const previous = resolved.previous
      ? filterTransactionsByRange(transactions, resolved.previous)
      : [];
    return {
      currentTxs: current,
      previousTxs: previous,
      hasPreviousPeriod: resolved.previous !== null,
    };
  }, [transactions, period, customRange]);

  const kpis = useMemo(
    () => computeKpis(currentTxs, previousTxs, hasPreviousPeriod),
    [currentTxs, previousTxs, hasPreviousPeriod]
  );

  async function handleSaveTransaction(
    input: TransactionInput,
    editingId?: string
  ) {
    if (editingId) {
      const updated = await updateTransaction(config.mode, editingId, input);
      setTransactions((prev) =>
        prev.map((item) => (item.id === editingId ? updated : item))
      );
      addToast('success', 'Transaksi berhasil diperbarui.');
    } else {
      const created = await createTransaction(config.mode, input);
      setTransactions((prev) =>
        [created, ...prev].sort((a, b) =>
          a.tanggal !== b.tanggal ? (a.tanggal < b.tanggal ? 1 : -1) : 0
        )
      );
      addToast('success', 'Transaksi baru berhasil disimpan.');
    }
  }

  async function handleDeleteTransaction(id: string) {
    try {
      await deleteTransaction(config.mode, id);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      addToast('success', 'Transaksi berhasil dihapus.');
    } catch (err) {
      addToast(
        'error',
        err instanceof Error ? err.message : 'Gagal menghapus transaksi.'
      );
      throw err;
    }
  }

  function handleResetDemo() {
    const fresh = resetDemoTransactions();
    setTransactions(fresh);
    addToast('info', 'Data demo dikembalikan ke contoh awal.');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        mode={config.mode}
        sheetName={config.sheetName}
        period={period}
        customRange={customRange}
        theme={theme}
        isRefreshing={isRefreshing}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
        onRefresh={() => {
          void loadAll(true);
        }}
        onToggleTheme={handleToggleTheme}
        onOpenAdd={() => {
          setEditingTx(null);
          setIsTxModalOpen(true);
        }}
        onOpenSetup={() => setIsSetupOpen(true)}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {config.mode === 'demo' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <div className="flex items-center gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                Anda sedang melihat <strong>Mode Demo</strong> (data contoh tersimpan di
                browser). Sambungkan ke Google Sheets agar semua perubahan tersimpan
                langsung di Spreadsheet Anda.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsSetupOpen(true)}
              className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white transition hover:bg-amber-700"
            >
              Lihat Panduan Setup
            </button>
          </div>
        )}

        {loadError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                void loadAll(true);
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white transition hover:bg-rose-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              Memuat data arus kas...
            </div>
          </div>
        ) : (
          <>
            <KpiCards kpis={kpis} periodLabel={PERIOD_LABELS[period]} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <CashflowChart
                  transactions={currentTxs}
                  isDark={theme === 'dark'}
                />
              </div>
              <div>
                <CategoryBreakdown transactions={currentTxs} />
              </div>
            </div>

            <TransactionTable
              transactions={currentTxs}
              mode={config.mode}
              onEdit={(tx) => {
                setEditingTx(tx);
                setIsTxModalOpen(true);
              }}
              onDelete={(tx) => setDeletingTx(tx)}
              onAdd={() => {
                setEditingTx(null);
                setIsTxModalOpen(true);
              }}
              onResetDemo={handleResetDemo}
            />
          </>
        )}
      </main>

      <TransactionModal
        isOpen={isTxModalOpen}
        editingTx={editingTx}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSaveTransaction}
      />

      <DeleteConfirmModal
        tx={deletingTx}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDeleteTransaction}
      />

      <SetupGuideModal
        isOpen={isSetupOpen}
        mode={config.mode}
        sheetName={config.sheetName}
        onClose={() => setIsSetupOpen(false)}
        onCopied={(msg) => addToast('success', msg)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
