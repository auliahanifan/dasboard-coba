import type { Transaction, TransactionType } from '../types/transaction';
import { toIsoDate } from './format';

interface SeedBlueprint {
  monthsAgo: number;
  day: number;
  tipe: TransactionType;
  kategori: string;
  deskripsi: string;
  nominal: number;
  metode_bayar: string;
}

const BLUEPRINTS: SeedBlueprint[] = [
  // Bulan ini (monthsAgo: 0)
  { monthsAgo: 0, day: 25, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Pelunasan Invoice #INV-2611 PT Nusantara Digital', nominal: 18500000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 0, day: 23, tipe: 'Pengeluaran', kategori: 'Marketing & Iklan', deskripsi: 'Top-up Meta Ads & Google Ads Kampanye November', nominal: 4200000, metode_bayar: 'Kartu Kredit' },
  { monthsAgo: 0, day: 21, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Penjualan Paket Langganan Bisnis (12 Klien)', nominal: 9600000, metode_bayar: 'QRIS' },
  { monthsAgo: 0, day: 19, tipe: 'Pengeluaran', kategori: 'Operasional', deskripsi: 'Langganan Cloud Hosting, Domain & SaaS Bulanan', nominal: 1850000, metode_bayar: 'Kartu Kredit' },
  { monthsAgo: 0, day: 16, tipe: 'Pemasukan', kategori: 'Jasa & Konsultasi', deskripsi: 'Retainer Konsultasi Implementasi Sistem ERP', nominal: 12000000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 0, day: 14, tipe: 'Pengeluaran', kategori: 'Bahan Baku', deskripsi: 'Pembelian Kemasan & Stok Packaging Batch #14', nominal: 3750000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 0, day: 12, tipe: 'Pemasukan', kategori: 'Komisi', deskripsi: 'Komisi Partner Afiliasi Q4', nominal: 3450000, metode_bayar: 'E-Wallet' },
  { monthsAgo: 0, day: 10, tipe: 'Pengeluaran', kategori: 'Transportasi', deskripsi: 'Ongkos Kirim Ekspedisi & Kurir Dalam Kota', nominal: 920000, metode_bayar: 'QRIS' },
  { monthsAgo: 0, day: 7, tipe: 'Pengeluaran', kategori: 'Sewa & Utilitas', deskripsi: 'Sewa Ruang Kerja, Listrik & Internet Fiber', nominal: 5500000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 0, day: 5, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Penjualan Retail Harian Marketplace & Direct', nominal: 7800000, metode_bayar: 'QRIS' },
  { monthsAgo: 0, day: 2, tipe: 'Pengeluaran', kategori: 'Gaji & Tim', deskripsi: 'Payroll Tim Operasional & Admin', nominal: 14500000, metode_bayar: 'Transfer Bank' },

  // Bulan lalu (monthsAgo: 1)
  { monthsAgo: 1, day: 28, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Order Korporat CV Maju Bersama', nominal: 14200000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 25, tipe: 'Pengeluaran', kategori: 'Perlengkapan', deskripsi: 'Pembelian Printer Thermal & Barcode Scanner', nominal: 2150000, metode_bayar: 'E-Wallet' },
  { monthsAgo: 1, day: 21, tipe: 'Pemasukan', kategori: 'Jasa & Konsultasi', deskripsi: 'Workshop Pelatihan Tim Klien Bandung', nominal: 8500000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 18, tipe: 'Pengeluaran', kategori: 'Marketing & Iklan', deskripsi: 'Biaya Kolaborasi Kreator & Endorsement', nominal: 3600000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 15, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Penjualan Produk Utama Minggu ke-2', nominal: 11300000, metode_bayar: 'QRIS' },
  { monthsAgo: 1, day: 12, tipe: 'Pengeluaran', kategori: 'Bahan Baku', deskripsi: 'Restock Material Produksi Gudang Utama', nominal: 4900000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 9, tipe: 'Pengeluaran', kategori: 'Sewa & Utilitas', deskripsi: 'Sewa Ruang Kerja, Listrik & Air', nominal: 5400000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 6, tipe: 'Pemasukan', kategori: 'Refund', deskripsi: 'Pengembalian Deposit Vendor Event', nominal: 1500000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 3, tipe: 'Pengeluaran', kategori: 'Gaji & Tim', deskripsi: 'Payroll Tim Operasional & Admin', nominal: 14000000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 1, day: 2, tipe: 'Pengeluaran', kategori: 'Operasional', deskripsi: 'Konsumsi Rapat & Alat Tulis Kantor', nominal: 680000, metode_bayar: 'Tunai' },

  // 2 Bulan lalu (monthsAgo: 2)
  { monthsAgo: 2, day: 27, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Closing Proyek Aplikasi Kasir Retail', nominal: 16000000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 2, day: 22, tipe: 'Pengeluaran', kategori: 'Marketing & Iklan', deskripsi: 'Kampanye Iklan Peluncuran Fitur Baru', nominal: 3100000, metode_bayar: 'Kartu Kredit' },
  { monthsAgo: 2, day: 19, tipe: 'Pemasukan', kategori: 'Investasi', deskripsi: 'Bagi Hasil Penempatan Dana Kas Jangka Pendek', nominal: 2400000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 2, day: 15, tipe: 'Pengeluaran', kategori: 'Bahan Baku', deskripsi: 'Pengadaan Stok Awal Kuartal', nominal: 4100000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 2, day: 11, tipe: 'Pemasukan', kategori: 'Penjualan', deskripsi: 'Penjualan Bundling Produk & Layanan', nominal: 9800000, metode_bayar: 'QRIS' },
  { monthsAgo: 2, day: 8, tipe: 'Pengeluaran', kategori: 'Sewa & Utilitas', deskripsi: 'Sewa Ruang Kerja & Internet', nominal: 5400000, metode_bayar: 'Transfer Bank' },
  { monthsAgo: 2, day: 5, tipe: 'Pengeluaran', kategori: 'Transportasi', deskripsi: 'BBM & Perjalanan Dinas Kunjungan Klien', nominal: 1250000, metode_bayar: 'Tunai' },
  { monthsAgo: 2, day: 2, tipe: 'Pengeluaran', kategori: 'Gaji & Tim', deskripsi: 'Payroll Tim Operasional & Admin', nominal: 13500000, metode_bayar: 'Transfer Bank' },
];

export function generateDemoTransactions(referenceDate = new Date()): Transaction[] {
  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth();
  const todayDay = referenceDate.getDate();

  return BLUEPRINTS.map((item, idx) => {
    const targetMonthDate = new Date(refYear, refMonth - item.monthsAgo, 1);
    const daysInMonth = new Date(
      targetMonthDate.getFullYear(),
      targetMonthDate.getMonth() + 1,
      0
    ).getDate();

    const maxDay = item.monthsAgo === 0 ? Math.min(todayDay, daysInMonth) : daysInMonth;
    const clampedDay = Math.max(1, Math.min(item.day, maxDay));
    const txDate = new Date(
      targetMonthDate.getFullYear(),
      targetMonthDate.getMonth(),
      clampedDay
    );
    const isoDate = toIsoDate(txDate);
    const timestamp = `${isoDate}T10:00:00.000Z`;

    return {
      id: `demo-${idx + 1}`,
      tanggal: isoDate,
      tipe: item.tipe,
      kategori: item.kategori,
      deskripsi: item.deskripsi,
      nominal: item.nominal,
      metode_bayar: item.metode_bayar,
      created_at: timestamp,
      updated_at: timestamp,
    };
  }).sort((a, b) => (a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0));
}
