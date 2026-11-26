export type TransactionType = 'Pemasukan' | 'Pengeluaran';

export type PaymentMethod =
  | 'Transfer Bank'
  | 'QRIS'
  | 'Tunai'
  | 'E-Wallet'
  | 'Kartu Kredit';

export interface Transaction {
  id: string;
  tanggal: string; // YYYY-MM-DD
  tipe: TransactionType;
  kategori: string;
  deskripsi: string;
  nominal: number;
  metode_bayar: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionInput {
  tanggal: string;
  tipe: TransactionType;
  kategori: string;
  deskripsi: string;
  nominal: number;
  metode_bayar: string;
}

export type AppMode = 'demo' | 'sheets';

export interface AppConfig {
  mode: AppMode;
  appName: string;
  sheetName: string;
}

export type PeriodPreset =
  | 'this_month'
  | 'last_month'
  | 'last_90_days'
  | 'this_year'
  | 'all'
  | 'custom';

export interface DateRange {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

export const INCOME_CATEGORIES: readonly string[] = [
  'Penjualan',
  'Jasa & Konsultasi',
  'Komisi',
  'Investasi',
  'Refund',
  'Lainnya',
];

export const EXPENSE_CATEGORIES: readonly string[] = [
  'Operasional',
  'Gaji & Tim',
  'Marketing & Iklan',
  'Bahan Baku',
  'Sewa & Utilitas',
  'Transportasi',
  'Perlengkapan',
  'Lainnya',
];

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Transfer Bank',
  'QRIS',
  'Tunai',
  'E-Wallet',
  'Kartu Kredit',
];

export const PERIOD_LABELS: Record<PeriodPreset, string> = {
  this_month: 'Bulan Ini',
  last_month: 'Bulan Lalu',
  last_90_days: '90 Hari Terakhir',
  this_year: 'Tahun Ini',
  all: 'Semua Waktu',
  custom: 'Rentang Kustom',
};
