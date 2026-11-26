import {
  callGasGet,
  callGasPost,
  isGasConfigured,
  type GasHealthResponse,
  type GasListResponse,
  type GasMutationResponse,
} from './gas-client';
import { validateTransactionInput } from './types';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function logInfo(message: string, extra?: Record<string, unknown>): void {
  console.log(JSON.stringify({ level: 'info', message, ...extra }));
}

function logError(message: string, error: unknown, extra?: Record<string, unknown>): void {
  console.error(
    JSON.stringify({
      level: 'error',
      message,
      error: error instanceof Error ? error.message : String(error),
      ...extra,
    })
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();
    const configured = isGasConfigured(env);

    logInfo('api request', { method, path: pathname, mode: configured ? 'sheets' : 'demo' });

    if (method === 'GET' && pathname === '/api/health') {
      if (!configured) {
        return json({
          ok: true,
          mode: 'demo',
          timestamp: new Date().toISOString(),
        });
      }

      try {
        const health = await callGasGet<GasHealthResponse>(env, 'health');
        return json({
          ok: true,
          mode: 'sheets',
          sheet: health.sheet ?? env.SHEET_NAME,
          rows: health.rows ?? 0,
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        logError('gas health check failed', err);
        return json(
          {
            ok: false,
            mode: 'sheets',
            error: err instanceof Error ? err.message : 'Gagal menghubungi Google Apps Script.',
          },
          502
        );
      }
    }

    if (method === 'GET' && pathname === '/api/config') {
      return json({
        ok: true,
        mode: configured ? 'sheets' : 'demo',
        appName: env.APP_NAME,
        sheetName: env.SHEET_NAME,
      });
    }

    if (pathname === '/api/transactions') {
      if (!configured) {
        return json(
          {
            ok: false,
            mode: 'demo',
            error: 'GAS_WEB_APP_URL belum dikonfigurasi. Aplikasi berjalan dalam Mode Demo.',
          },
          503
        );
      }

      if (method === 'GET') {
        try {
          const result = await callGasGet<GasListResponse>(env, 'list');
          return json({
            ok: true,
            transactions: result.transactions ?? [],
          });
        } catch (err) {
          logError('list transactions failed', err);
          return json(
            {
              ok: false,
              error: err instanceof Error ? err.message : 'Gagal membaca data Google Sheets.',
            },
            502
          );
        }
      }

      if (method === 'POST') {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: 'Body JSON tidak valid.' }, 400);
        }

        const validated = validateTransactionInput(body);
        if (!validated.ok) {
          return json({ ok: false, error: validated.error }, 400);
        }

        try {
          const id = crypto.randomUUID();
          const result = await callGasPost<GasMutationResponse>(env, {
            action: 'create',
            data: { id, ...validated.data },
          });
          return json({ ok: true, transaction: result.transaction }, 201);
        } catch (err) {
          logError('create transaction failed', err);
          return json(
            {
              ok: false,
              error: err instanceof Error ? err.message : 'Gagal menyimpan transaksi ke Google Sheets.',
            },
            502
          );
        }
      }

      return json({ ok: false, error: `Method ${method} tidak didukung.` }, 405);
    }

    const txMatch = pathname.match(/^\/api\/transactions\/([^/]+)$/);
    if (txMatch) {
      if (!configured) {
        return json(
          {
            ok: false,
            mode: 'demo',
            error: 'GAS_WEB_APP_URL belum dikonfigurasi. Aplikasi berjalan dalam Mode Demo.',
          },
          503
        );
      }

      const id = decodeURIComponent(txMatch[1]);

      if (method === 'PUT') {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: 'Body JSON tidak valid.' }, 400);
        }

        const validated = validateTransactionInput(body);
        if (!validated.ok) {
          return json({ ok: false, error: validated.error }, 400);
        }

        try {
          const result = await callGasPost<GasMutationResponse>(env, {
            action: 'update',
            id,
            data: validated.data,
          });
          return json({ ok: true, transaction: result.transaction });
        } catch (err) {
          logError('update transaction failed', err, { id });
          return json(
            {
              ok: false,
              error: err instanceof Error ? err.message : 'Gagal memperbarui transaksi.',
            },
            502
          );
        }
      }

      if (method === 'DELETE') {
        try {
          const result = await callGasPost<GasMutationResponse>(env, {
            action: 'delete',
            id,
          });
          return json({ ok: true, id: result.id ?? id });
        } catch (err) {
          logError('delete transaction failed', err, { id });
          return json(
            {
              ok: false,
              error: err instanceof Error ? err.message : 'Gagal menghapus transaksi.',
            },
            502
          );
        }
      }

      return json({ ok: false, error: `Method ${method} tidak didukung.` }, 405);
    }

    if (pathname.startsWith('/api/')) {
      return json({ ok: false, error: 'Endpoint API tidak ditemukan.' }, 404);
    }

    return new Response('Not Found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
