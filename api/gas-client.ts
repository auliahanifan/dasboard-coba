import type { Transaction } from './types';

const DEFAULT_GAS_API_SECRET = 'aruskas-secret-2026-9f4c8e2a7b1d6c3e';

interface GasBaseResponse {
  ok: boolean;
  error?: string;
}

export interface GasListResponse extends GasBaseResponse {
  transactions?: Transaction[];
}

export interface GasMutationResponse extends GasBaseResponse {
  transaction?: Transaction;
  id?: string;
}

export interface GasHealthResponse extends GasBaseResponse {
  sheet?: string;
  rows?: number;
}

export function isGasConfigured(env: Env): boolean {
  const url = (env.GAS_WEB_APP_URL ?? '').trim();
  return url.startsWith('https://');
}

function getGasUrl(env: Env): string {
  const url = (env.GAS_WEB_APP_URL ?? '').trim();
  if (!url.startsWith('https://')) {
    throw new Error('GAS_WEB_APP_URL belum dikonfigurasi.');
  }
  return url;
}

async function parseGasResponse<T extends GasBaseResponse>(response: Response): Promise<T> {
  const rawText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Google Apps Script merespons HTTP ${response.status}. Pastikan Web App sudah di-deploy ulang.`
    );
  }

  let parsed: T;
  try {
    parsed = JSON.parse(rawText) as T;
  } catch {
    throw new Error(
      'Respons Google Apps Script bukan JSON. Pastikan pengaturan "Who has access" saat Deploy Web App disetel ke "Anyone".'
    );
  }

  if (!parsed.ok) {
    throw new Error(parsed.error || 'Terjadi kesalahan pada Google Apps Script.');
  }

  return parsed;
}

export async function callGasGet<T extends GasBaseResponse>(
  env: Env,
  action: 'list' | 'health'
): Promise<T> {
  const url = new URL(getGasUrl(env));
  url.searchParams.set('action', action);

  const secret = (env.GAS_API_SECRET ?? '').trim() || DEFAULT_GAS_API_SECRET;
  if (secret) {
    url.searchParams.set('secret', secret);
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    redirect: 'follow',
    headers: {
      Accept: 'application/json',
    },
  });

  return parseGasResponse<T>(response);
}

export async function callGasPost<T extends GasBaseResponse>(
  env: Env,
  payload: Record<string, unknown>
): Promise<T> {
  const url = getGasUrl(env);
  const secret = (env.GAS_API_SECRET ?? '').trim() || DEFAULT_GAS_API_SECRET;

  const body = secret ? { ...payload, secret } : payload;

  const response = await fetch(url, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  return parseGasResponse<T>(response);
}
