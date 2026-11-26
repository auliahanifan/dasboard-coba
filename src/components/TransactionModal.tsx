import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { formatIDR, todayIsoDate } from '../lib/format';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  type Transaction,
  type TransactionInput,
  type TransactionType,
} from '../types/transaction';

interface TransactionModalProps {
  isOpen: boolean;
  editingTx: Transaction | null;
  onClose: () => void;
  onSubmit: (input: TransactionInput, editingId?: string) => Promise<void>;
}

const CUSTOM_CATEGORY_VALUE = '__custom__';

export function TransactionModal({
  isOpen,
  editingTx,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [tipe, setTipe] = useState<TransactionType>('Pengeluaran');
  const [tanggal, setTanggal] = useState(todayIsoDate());
  const [kategoriSelect, setKategoriSelect] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [customKategori, setCustomKategori] = useState('');
  const [nominalText, setNominalText] = useState('');
  const [metodeBayar, setMetodeBayar] = useState<string>(PAYMENT_METHODS[0]);
  const [deskripsi, setDeskripsi] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const presets = tipe === 'Pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setIsSaving(false);

    if (editingTx) {
      setTipe(editingTx.tipe);
      setTanggal(editingTx.tanggal);
      setNominalText(String(editingTx.nominal));
      setMetodeBayar(editingTx.metode_bayar || PAYMENT_METHODS[0]);
      setDeskripsi(editingTx.deskripsi);

      const list =
        editingTx.tipe === 'Pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      if (list.includes(editingTx.kategori)) {
        setKategoriSelect(editingTx.kategori);
        setCustomKategori('');
      } else {
        setKategoriSelect(CUSTOM_CATEGORY_VALUE);
        setCustomKategori(editingTx.kategori);
      }
    } else {
      setTipe('Pengeluaran');
      setTanggal(todayIsoDate());
      setKategoriSelect(EXPENSE_CATEGORIES[0]);
      setCustomKategori('');
      setNominalText('');
      setMetodeBayar(PAYMENT_METHODS[0]);
      setDeskripsi('');
    }
  }, [isOpen, editingTx]);

  if (!isOpen) return null;

  function handleTypeSwitch(nextType: TransactionType) {
    setTipe(nextType);
    const nextList =
      nextType === 'Pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (kategoriSelect !== CUSTOM_CATEGORY_VALUE && !nextList.includes(kategoriSelect)) {
      setKategoriSelect(nextList[0]);
    }
  }

  const numericNominal = Number(nominalText.replace(/[^\d]/g, '')) || 0;

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const finalKategori =
      kategoriSelect === CUSTOM_CATEGORY_VALUE
        ? customKategori.trim()
        : kategoriSelect;

    if (!tanggal) {
      setError('Tanggal transaksi wajib diisi.');
      return;
    }
    if (!finalKategori) {
      setError('Kategori wajib dipilih atau diisi.');
      return;
    }
    if (!deskripsi.trim()) {
      setError('Deskripsi transaksi wajib diisi.');
      return;
    }
    if (numericNominal <= 0) {
      setError('Nominal harus lebih besar dari Rp 0.');
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit(
        {
          tanggal,
          tipe,
          kategori: finalKategori,
          deskripsi: deskripsi.trim(),
          nominal: numericNominal,
          metode_bayar: metodeBayar,
        },
        editingTx?.id
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menyimpan transaksi.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <h2
            id="tx-modal-title"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            {editingTx ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 p-5">
          {/* Segmented Switch */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tipe Transaksi
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
              {(['Pemasukan', 'Pengeluaran'] as TransactionType[]).map((t) => {
                const active = tipe === t;
                const activeCls =
                  t === 'Pemasukan'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-rose-600 text-white shadow-xs';
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeSwitch(t)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      active
                        ? activeCls
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-tanggal"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Tanggal
              </label>
              <input
                id="tx-tanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="tx-nominal"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Nominal (Rp)
              </label>
              <input
                id="tx-nominal"
                type="text"
                inputMode="numeric"
                value={nominalText}
                onChange={(e) =>
                  setNominalText(e.target.value.replace(/[^\d]/g, ''))
                }
                placeholder="Contoh: 1500000"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {numericNominal > 0 && (
                <p className="mt-1 text-[11px] font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                  {formatIDR(numericNominal)}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-kategori"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Kategori
              </label>
              <select
                id="tx-kategori"
                value={kategoriSelect}
                onChange={(e) => setKategoriSelect(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {presets.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={CUSTOM_CATEGORY_VALUE}>+ Kategori Lainnya...</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-metode"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Metode Bayar
              </label>
              <select
                id="tx-metode"
                value={metodeBayar}
                onChange={(e) => setMetodeBayar(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {kategoriSelect === CUSTOM_CATEGORY_VALUE && (
            <div>
              <label
                htmlFor="tx-custom-cat"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Nama Kategori Kustom
              </label>
              <input
                id="tx-custom-cat"
                type="text"
                value={customKategori}
                onChange={(e) => setCustomKategori(e.target.value)}
                placeholder="Misal: Pajak & Perizinan"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="tx-deskripsi"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Deskripsi / Keterangan
            </label>
            <input
              id="tx-deskripsi"
              type="text"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Contoh: Pembayaran invoice proyek website"
              required
              maxLength={240}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="h-9.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-9.5 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingTx ? 'Simpan Perubahan' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
