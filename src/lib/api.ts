import type {
  AppConfig,
  AppMode,
  Transaction,
  TransactionInput,
} from '../types/transaction';
import { generateDemoTransactions } from './demo-data';

const DEMO_STORAGE_KEY = 'aruskas_demo_transactions_v1';

function readDemoStore(): Transaction[] {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const seed = generateDemoTransactions();
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Transaction[];
    }
  } catch {
    // Fallback to fresh seed if localStorage is malformed
  }
  const fresh = generateDemoTransactions();
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function writeDemoStore(items: Transaction[]): void {
  const sorted = [...items].sort((a, b) =>
    a.tanggal !== b.tanggal
      ? a.tanggal < b.tanggal
        ? 1
        : -1
      : a.created_at < b.created_at
        ? 1
        : -1
  );
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(sorted));
}

export function resetDemoTransactions(): Transaction[] {
  const seed = generateDemoTransactions();
  writeDemoStore(seed);
  return seed;
}

export async function fetchAppConfig(): Promise<AppConfig> {
  try {
    const res = await fetch('/api/config', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Gagal memuat konfigurasi');
    }
    const data = (await res.json()) as {
      ok: boolean;
      mode?: AppMode;
      appName?: string;
      sheetName?: string;
    };
    return {
      mode: data.mode === 'sheets' ? 'sheets' : 'demo',
      appName: data.appName || 'ArusKas Dashboard',
      sheetName: data.sheetName || 'Transaksi',
    };
  } catch {
    return {
      mode: 'demo',
      appName: 'ArusKas Dashboard',
      sheetName: 'Transaksi',
    };
  }
}

async function parseApiJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Permintaan gagal (HTTP ${res.status}).`);
  }
  return data;
}

export async function listTransactions(mode: AppMode): Promise<Transaction[]> {
  if (mode === 'demo') {
    return readDemoStore();
  }

  const res = await fetch('/api/transactions', { cache: 'no-store' });
  const data = await parseApiJson<{ transactions: Transaction[] }>(res);
  return data.transactions;
}

export async function createTransaction(
  mode: AppMode,
  input: TransactionInput
): Promise<Transaction> {
  if (mode === 'demo') {
    const now = new Date().toISOString();
    const tx: Transaction = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `demo-${Date.now()}`,
      ...input,
      created_at: now,
      updated_at: now,
    };
    const items = readDemoStore();
    writeDemoStore([tx, ...items]);
    return tx;
  }

  const res = await fetch('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseApiJson<{ transaction: Transaction }>(res);
  return data.transaction;
}

export async function updateTransaction(
  mode: AppMode,
  id: string,
  input: TransactionInput
): Promise<Transaction> {
  if (mode === 'demo') {
    const items = readDemoStore();
    const idx = items.findIndex((t) => t.id === id);
    if (idx === -1) {
      throw new Error('Transaksi tidak ditemukan.');
    }
    const updated: Transaction = {
      ...items[idx],
      ...input,
      updated_at: new Date().toISOString(),
    };
    items[idx] = updated;
    writeDemoStore(items);
    return updated;
  }

  const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseApiJson<{ transaction: Transaction }>(res);
  return data.transaction;
}

export async function deleteTransaction(mode: AppMode, id: string): Promise<void> {
  if (mode === 'demo') {
    const items = readDemoStore();
    const filtered = items.filter((t) => t.id !== id);
    writeDemoStore(filtered);
    return;
  }

  const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseApiJson<{ ok: boolean }>(res);
}
