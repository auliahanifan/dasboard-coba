/**
 * ArusKas Dashboard — Google Apps Script Web App API
 *
 * Cara pasang:
 * 1. Buka Google Sheets baru (atau yang sudah ada).
 * 2. Klik menu Extensions -> Apps Script.
 * 3. Hapus semua kode bawaan, lalu tempel (paste) seluruh isi file ini.
 * 4. Simpan (Ctrl/Cmd + S), lalu jalankan fungsi `setupSheet` sekali untuk membuat tab "Transaksi" (opsional, otomatis dibuat saat request pertama).
 * 5. Klik Deploy -> New deployment -> pilih tipe "Web app":
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Salin Web App URL dan masukkan ke `.dev.vars` (lokal) atau `wrangler secret put GAS_WEB_APP_URL` (Cloudflare Workers).
 *
 * Catatan Keamanan:
 * `API_SECRET` sudah di-hardcode di bawah agar langsung cocok dengan Cloudflare Worker (`api/gas-client.ts`).
 * Anda dapat mengganti nilainya di kedua tempat jika diinginkan.
 */

const SHEET_NAME = 'Transaksi';
const API_SECRET = 'aruskas-secret-2026-9f4c8e2a7b1d6c3e';
const HEADERS = [
  'id',
  'tanggal',
  'tipe',
  'kategori',
  'deskripsi',
  'nominal',
  'metode_bayar',
  'created_at',
  'updated_at',
];

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(providedSecret) {
  if (!API_SECRET) return true;
  return String(providedSecret || '') === API_SECRET;
}

function ensureSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const hasHeaders = HEADERS.every(function (header, idx) {
    return String(firstRow[idx] || '').trim().toLowerCase() === header;
  });

  if (!hasHeaders) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('left');
    sheet.setFrozenRows(1);

    // Format kolom nominal (kolom F) dan tanggal (kolom B)
    sheet.getRange('B2:B').setNumberFormat('yyyy-mm-dd');
    sheet.getRange('F2:F').setNumberFormat('#,##0');

    // Lebar kolom yang nyaman dibaca
    const widths = [240, 115, 115, 160, 280, 140, 140, 180, 180];
    widths.forEach(function (w, i) {
      sheet.setColumnWidth(i + 1, w);
    });
  }

  return sheet;
}

/**
 * Jalankan fungsi ini dari editor Apps Script jika ingin menyiapkan header sheet secara manual.
 */
function setupSheet() {
  const sheet = ensureSheet();
  Logger.log('Sheet siap digunakan: ' + sheet.getName());
}

function formatCellDate(val) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  const str = String(val || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  return str;
}

function formatCellTimestamp(val) {
  if (val instanceof Date) {
    return val.toISOString();
  }
  return String(val || '').trim();
}

function rowToTransaction(row) {
  return {
    id: String(row[0] || '').trim(),
    tanggal: formatCellDate(row[1]),
    tipe: String(row[2] || '').trim(),
    kategori: String(row[3] || '').trim(),
    deskripsi: String(row[4] || '').trim(),
    nominal: Number(row[5]) || 0,
    metode_bayar: String(row[6] || '').trim(),
    created_at: formatCellTimestamp(row[7]),
    updated_at: formatCellTimestamp(row[8]),
  };
}

function readAllTransactions(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const transactions = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (!row[0] && !row[1] && !row[4]) continue;
    transactions.push(rowToTransaction(row));
  }

  transactions.sort(function (a, b) {
    if (a.tanggal !== b.tanggal) {
      return a.tanggal < b.tanggal ? 1 : -1;
    }
    return (a.created_at || '') < (b.created_at || '') ? 1 : -1;
  });

  return transactions;
}

function findRowIndexById(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === id) {
      return i + 2;
    }
  }
  return -1;
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (!isAuthorized(params.secret)) {
      return jsonResponse({ ok: false, error: 'Akses ditolak: API_SECRET tidak cocok.' });
    }

    const action = params.action || 'list';
    const sheet = ensureSheet();

    if (action === 'health') {
      return jsonResponse({
        ok: true,
        sheet: SHEET_NAME,
        rows: Math.max(0, sheet.getLastRow() - 1),
      });
    }

    if (action === 'list') {
      const transactions = readAllTransactions(sheet);
      return jsonResponse({ ok: true, transactions: transactions });
    }

    return jsonResponse({ ok: false, error: 'Action GET tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(rawBody);

    if (!isAuthorized(body.secret)) {
      return jsonResponse({ ok: false, error: 'Akses ditolak: API_SECRET tidak cocok.' });
    }

    const action = body.action;
    const sheet = ensureSheet();
    const now = new Date().toISOString();

    if (action === 'create') {
      const data = body.data || {};
      const tx = {
        id: String(data.id || Utilities.getUuid()),
        tanggal: formatCellDate(data.tanggal),
        tipe: String(data.tipe || '').trim(),
        kategori: String(data.kategori || '').trim(),
        deskripsi: String(data.deskripsi || '').trim(),
        nominal: Number(data.nominal) || 0,
        metode_bayar: String(data.metode_bayar || '').trim(),
        created_at: now,
        updated_at: now,
      };

      if (!tx.tanggal || !tx.tipe || !tx.kategori || !tx.deskripsi || tx.nominal <= 0 || !tx.metode_bayar) {
        return jsonResponse({ ok: false, error: 'Data transaksi tidak lengkap atau nominal tidak valid.' });
      }

      sheet.appendRow([
        tx.id,
        tx.tanggal,
        tx.tipe,
        tx.kategori,
        tx.deskripsi,
        tx.nominal,
        tx.metode_bayar,
        tx.created_at,
        tx.updated_at,
      ]);

      const insertedRow = sheet.getLastRow();
      sheet.getRange(insertedRow, 2).setNumberFormat('yyyy-mm-dd');
      sheet.getRange(insertedRow, 6).setNumberFormat('#,##0');

      return jsonResponse({ ok: true, transaction: tx });
    }

    if (action === 'update') {
      const id = String(body.id || '').trim();
      const data = body.data || {};
      if (!id) {
        return jsonResponse({ ok: false, error: 'ID transaksi wajib diisi.' });
      }

      const rowIndex = findRowIndexById(sheet, id);
      if (rowIndex === -1) {
        return jsonResponse({ ok: false, error: 'Transaksi tidak ditemukan di Google Sheets.' });
      }

      const existingCreatedAt = formatCellTimestamp(sheet.getRange(rowIndex, 8).getValue()) || now;
      const updated = {
        id: id,
        tanggal: formatCellDate(data.tanggal),
        tipe: String(data.tipe || '').trim(),
        kategori: String(data.kategori || '').trim(),
        deskripsi: String(data.deskripsi || '').trim(),
        nominal: Number(data.nominal) || 0,
        metode_bayar: String(data.metode_bayar || '').trim(),
        created_at: existingCreatedAt,
        updated_at: now,
      };

      if (!updated.tanggal || !updated.tipe || !updated.kategori || !updated.deskripsi || updated.nominal <= 0 || !updated.metode_bayar) {
        return jsonResponse({ ok: false, error: 'Data transaksi tidak lengkap atau nominal tidak valid.' });
      }

      sheet.getRange(rowIndex, 2, 1, 8).setValues([[
        updated.tanggal,
        updated.tipe,
        updated.kategori,
        updated.deskripsi,
        updated.nominal,
        updated.metode_bayar,
        updated.created_at,
        updated.updated_at,
      ]]);

      return jsonResponse({ ok: true, transaction: updated });
    }

    if (action === 'delete') {
      const id = String(body.id || '').trim();
      if (!id) {
        return jsonResponse({ ok: false, error: 'ID transaksi wajib diisi.' });
      }

      const rowIndex = findRowIndexById(sheet, id);
      if (rowIndex === -1) {
        return jsonResponse({ ok: false, error: 'Transaksi tidak ditemukan di Google Sheets.' });
      }

      sheet.deleteRow(rowIndex);
      return jsonResponse({ ok: true, id: id });
    }

    return jsonResponse({ ok: false, error: 'Action POST tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Ignore if lock was not held
    }
  }
}
