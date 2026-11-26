# ArusKas — Dashboard Keuangan Berbasis Google Sheets & Cloudflare Workers

Dashboard Arus Kas (Pemasukan & Pengeluaran) full-stack menggunakan **React + Vite + Tailwind CSS v4 + Recharts**, dengan **Cloudflare Workers** sebagai API proxy dan **Google Sheets (via Google Apps Script Web App)** sebagai database.

## Fitur Utama

- **Dual Mode Otomatis**:
  - **Mode Demo**: Langsung jalan tanpa konfigurasi apa pun menggunakan data contoh realistis dalam Rupiah (`localStorage`).
  - **Mode Google Sheets Live**: Aktif otomatis begitu `GAS_WEB_APP_URL` dikonfigurasi.
- **Ringkasan KPI**: Total Pemasukan, Total Pengeluaran, Arus Kas Bersih (+ Margin %), dan Jumlah Transaksi beserta perbandingan persentase terhadap periode sebelumnya.
- **Visualisasi Interaktif**: Grafik tren Arus Kas (Bar / Area, Harian / Bulanan) dan Donut Chart breakdown kategori.
- **CRUD Transaksi Lengkap**: Tambah, edit, hapus, cari, filter (Tipe, Kategori, Metode Bayar, Periode), serta pengurutan dan paginasi.
- **Tema Light & Dark**: Bisa diganti langsung dari header dan tersimpan di browser.

---

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan di terminal (biasanya `http://localhost:5173`).

---

## Cara Menghubungkan ke Google Sheets

1. Buka [sheets.new](https://sheets.new) untuk membuat Google Spreadsheet baru.
2. Klik menu **Extensions → Apps Script**.
3. Hapus semua kode bawaan, lalu salin seluruh isi file [`google-apps-script/Code.gs`](google-apps-script/Code.gs) ke editor Apps Script dan simpan (`Ctrl/Cmd + S`).
4. (Opsional) Jalankan fungsi `setupSheet` sekali untuk langsung membuat tab **`Transaksi`** beserta header kolomnya. Jika dilewati, tab akan dibuat otomatis pada request pertama.
5. Klik **Deploy → New deployment**:
   - Pilih tipe **Web app**
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
6. Salin **Web app URL** yang muncul.
7. Buka file `.dev.vars` di root project (salin dari `.dev.vars.example` jika perlu) dan isi:
   ```env
   GAS_WEB_APP_URL="https://script.google.com/macros/s/DEPLOYMENT_ID/exec"
   ```
8. Restart `npm run dev` dan refresh dashboard — badge di header akan berubah menjadi **Google Sheets (Transaksi)**.

### Catatan Keamanan (`API_SECRET`)

`API_SECRET` sudah di-hardcode langsung di [`google-apps-script/Code.gs`](google-apps-script/Code.gs) dan [`api/gas-client.ts`](api/gas-client.ts), sehingga Anda tidak perlu mengatur Script Properties maupun `GAS_API_SECRET` secara terpisah. Jika ingin menggantinya, pastikan nilainya sama di kedua file tersebut (atau override lewat `GAS_API_SECRET`).

---

## Deploy ke Cloudflare Workers

```bash
# 1. Login ke Cloudflare (jika belum)
npx wrangler login

# 2. Simpan URL Web App Google Apps Script sebagai secret produksi
npx wrangler secret put GAS_WEB_APP_URL

# 3. Build & deploy
npm run deploy
```
