import { useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { formatDateID, formatIDR } from '../lib/format';
import type { Transaction } from '../types/transaction';

interface DeleteConfirmModalProps {
  tx: Transaction | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteConfirmModal({
  tx,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!tx) return null;

  async function handleConfirm() {
    if (!tx) return;
    setIsDeleting(true);
    try {
      await onConfirm(tx.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Hapus Transaksi?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tindakan ini akan menghapus baris transaksi secara permanen.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">
              {tx.kategori}
            </span>
            <span className="font-bold text-slate-900 tabular-nums dark:text-white">
              {formatIDR(tx.nominal)}
            </span>
          </div>
          <p className="mt-1 text-slate-600 dark:text-slate-300">{tx.deskripsi}</p>
          <p className="mt-1 text-slate-400 dark:text-slate-500">
            {formatDateID(tx.tanggal)} · {tx.metode_bayar}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
