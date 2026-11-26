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

export interface ValidationResult {
  ok: true;
  data: TransactionInput;
}

export interface ValidationError {
  ok: false;
  error: string;
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function validateTransactionInput(
  raw: unknown
): ValidationResult | ValidationError {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Payload transaksi harus berupa objek JSON.' };
  }

  const record = raw as Record<string, unknown>;
  const tanggal = typeof record.tanggal === 'string' ? record.tanggal.trim() : '';
  const tipe = record.tipe;
  const kategori = typeof record.kategori === 'string' ? record.kategori.trim() : '';
  const deskripsi = typeof record.deskripsi === 'string' ? record.deskripsi.trim() : '';
  const metode_bayar =
    typeof record.metode_bayar === 'string' ? record.metode_bayar.trim() : '';
  const nominal =
    typeof record.nominal === 'number'
      ? record.nominal
      : Number(record.nominal);

  if (!DATE_REGEX.test(tanggal)) {
    return { ok: false, error: 'Format tanggal harus YYYY-MM-DD.' };
  }

  const parsedDate = new Date(`${tanggal}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return { ok: false, error: 'Tanggal transaksi tidak valid.' };
  }

  if (tipe !== 'Pemasukan' && tipe !== 'Pengeluaran') {
    return { ok: false, error: 'Tipe harus "Pemasukan" atau "Pengeluaran".' };
  }

  if (!kategori || kategori.length > 80) {
    return { ok: false, error: 'Kategori wajib diisi (maksimal 80 karakter).' };
  }

  if (!deskripsi || deskripsi.length > 240) {
    return { ok: false, error: 'Deskripsi wajib diisi (maksimal 240 karakter).' };
  }

  if (!Number.isFinite(nominal) || nominal <= 0) {
    return { ok: false, error: 'Nominal harus berupa angka lebih dari 0.' };
  }

  if (!metode_bayar || metode_bayar.length > 60) {
    return { ok: false, error: 'Metode bayar wajib diisi.' };
  }

  return {
    ok: true,
    data: {
      tanggal,
      tipe,
      kategori,
      deskripsi,
      nominal: Math.round(nominal),
      metode_bayar,
    },
  };
}
