import { useState } from 'react';
import { Check, Copy, FileSpreadsheet, X } from 'lucide-react';
import { GAS_CODE_TEMPLATE } from '../lib/gas-template';
import type { AppMode } from '../types/transaction';

interface SetupGuideModalProps {
  isOpen: boolean;
  mode: AppMode;
  sheetName: string;
  onClose: () => void;
  onCopied: (label: string) => void;
}

export function SetupGuideModal({
  isOpen,
  mode,
  sheetName,
  onClose,
  onCopied,
}: SetupGuideModalProps) {
  const [copiedScript, setCopiedScript] = useState(false);

  if (!isOpen) return null;

  async function handleCopyScript() {
    await navigator.clipboard.writeText(GAS_CODE_TEMPLATE);
    setCopiedScript(true);
    onCopied('Kode Google Apps Script disalin ke clipboard.');
    setTimeout(() => setCopiedScript(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="setup-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Panduan Koneksi Google Sheets (Apps Script)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Status saat ini:{' '}
                <span className="font-semibold">
                  {mode === 'sheets'
                    ? `Terhubung ke Google Sheets (${sheetName})`
                    : 'Mode Demo (data tersimpan di browser)'}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Tutup panduan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                1
              </span>
              <h3 className="mt-2 font-bold text-slate-900 dark:text-white">
                Buat Google Sheets Baru
              </h3>
              <p className="mt-1">
                Buka <span className="font-medium">sheets.new</span> di browser.
                Script akan otomatis membuat tab bernama{' '}
                <code className="rounded bg-slate-200/80 px-1 py-0.5 dark:bg-slate-700">
                  {sheetName}
                </code>{' '}
                lengkap dengan header kolomnya.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                2
              </span>
              <h3 className="mt-2 font-bold text-slate-900 dark:text-white">
                Tempel Kode ke Apps Script
              </h3>
              <p className="mt-1">
                Di Google Sheets klik{' '}
                <span className="font-medium">Extensions → Apps Script</span>,
                hapus kode bawaan, lalu tempel kode di bawah ini dan tekan Simpan.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                3
              </span>
              <h3 className="mt-2 font-bold text-slate-900 dark:text-white">
                Deploy sebagai Web App
              </h3>
              <p className="mt-1">
                Klik <span className="font-medium">Deploy → New deployment</span>{' '}
                → pilih <span className="font-medium">Web app</span>. Set{' '}
                <span className="font-medium">Execute as: Me</span> dan{' '}
                <span className="font-medium">Who has access: Anyone</span>, lalu
                salin URL-nya.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                4
              </span>
              <h3 className="mt-2 font-bold text-slate-900 dark:text-white">
                Hubungkan ke Cloudflare Workers
              </h3>
              <p className="mt-1">
                Untuk lokal, isi{' '}
                <code className="rounded bg-slate-200/80 px-1 py-0.5 dark:bg-slate-700">
                  GAS_WEB_APP_URL
                </code>{' '}
                di file <code className="rounded bg-slate-200/80 px-1 py-0.5 dark:bg-slate-700">.dev.vars</code>. Untuk produksi, jalankan:{' '}
                <code className="rounded bg-slate-200/80 px-1 py-0.5 dark:bg-slate-700">
                  npx wrangler secret put GAS_WEB_APP_URL
                </code>
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white">
                Skema Kolom Sheet &ldquo;{sheetName}&rdquo;
              </span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <tr>
                    <th className="px-3 py-2">id</th>
                    <th className="px-3 py-2">tanggal</th>
                    <th className="px-3 py-2">tipe</th>
                    <th className="px-3 py-2">kategori</th>
                    <th className="px-3 py-2">deskripsi</th>
                    <th className="px-3 py-2">nominal</th>
                    <th className="px-3 py-2">metode_bayar</th>
                    <th className="px-3 py-2">created_at</th>
                    <th className="px-3 py-2">updated_at</th>
                  </tr>
                </thead>
              </table>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white">
                Kode Google Apps Script (google-apps-script/Code.gs)
              </span>
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                {copiedScript ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Kode
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-[11px] leading-relaxed text-slate-100 dark:border-slate-800">
              <code>{GAS_CODE_TEMPLATE}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
