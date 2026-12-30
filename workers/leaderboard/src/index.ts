/**
 * GaoHop Studio — Anonymous Global & Daily Leaderboard Worker (Cloudflare Workers + D1)
 * Endpoints:
 *   GET  /scores?mode=daily&date=YYYY-MM-DD  (or mode=alltime)
 *   POST /scores  { nickname, score, maxCombo, charId, durationSec, mode, dateKey }
 */

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
}

const ALLOWED_CHARS = new Set(['be_gao', 'ca_chep', 'chuon_chuon', 'den_long', 'chu_teu']);
const BLOCKED_WORDS = ['admin', 'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'dick', 'pussy', 'dm', 'vcl', 'clm', 'lon', 'cac'];

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed =
    origin &&
    (origin === 'https://flavors.gaohop.com' ||
      origin === 'https://gaohop.com' ||
      origin.startsWith('http://localhost:') ||
      origin.endsWith('.itch.zone') ||
      origin.endsWith('.workers.dev'));

  return {
    'Access-Control-Allow-Origin': allowed ? origin : 'https://flavors.gaohop.com',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function sanitizeNickname(raw: unknown): string {
  const cleaned = String(raw ?? '')
    .replace(/[<>"'&]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
  if (!cleaned) return 'Chef';
  const lower = cleaned.toLowerCase();
  if (BLOCKED_WORDS.some((w) => lower.includes(w))) {
    return 'GaoHop Chef';
  }
  return cleaned;
}

function isValidDateKey(raw: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(raw);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const headers = corsHeaders(request.headers.get('Origin'));

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'gaohop-leaderboard-api' }), { headers });
    }

    if (url.pathname === '/scores' && request.method === 'GET') {
      const mode = url.searchParams.get('mode') === 'daily' ? 'daily' : 'alltime';
      const dateParam = url.searchParams.get('date') ?? new Date().toISOString().slice(0, 10);
      const dateKey = isValidDateKey(dateParam) ? dateParam : new Date().toISOString().slice(0, 10);

      try {
        const query =
          mode === 'daily'
            ? env.DB.prepare(
                `SELECT nickname, score, max_combo AS maxCombo, char_id AS charId, date_key AS dateKey
                 FROM scores
                 WHERE mode = 'daily' AND date_key = ?
                 ORDER BY score DESC, max_combo DESC, id ASC
                 LIMIT 20`
              ).bind(dateKey)
            : env.DB.prepare(
                `SELECT nickname, score, max_combo AS maxCombo, char_id AS charId, date_key AS dateKey
                 FROM scores
                 ORDER BY score DESC, max_combo DESC, id ASC
                 LIMIT 20`
              );

        const { results } = await query.all();
        return new Response(JSON.stringify({ mode, dateKey, entries: results }), { status: 200, headers });
      } catch (err) {
        console.error(JSON.stringify({ event: 'lb_get_error', error: String(err) }));
        return new Response(JSON.stringify({ error: 'Database query failed' }), { status: 500, headers });
      }
    }

    if (url.pathname === '/scores' && request.method === 'POST') {
      try {
        const body = (await request.json()) as Record<string, unknown>;
        const nickname = sanitizeNickname(body.nickname);
        const score = Math.floor(Number(body.score));
        const maxCombo = Math.max(0, Math.min(200, Math.floor(Number(body.maxCombo) || 0)));
        const durationSec = Math.floor(Number(body.durationSec) || 0);
        const mode = body.mode === 'daily' ? 'daily' : 'alltime';
        const dateKey = typeof body.dateKey === 'string' && isValidDateKey(body.dateKey)
          ? body.dateKey
          : new Date().toISOString().slice(0, 10);
        const charId = typeof body.charId === 'string' && ALLOWED_CHARS.has(body.charId) ? body.charId : 'be_gao';

        // Basic server-side sanity anti-cheat
        if (!Number.isFinite(score) || score < 1 || score > 600) {
          return new Response(JSON.stringify({ error: 'Invalid score range' }), { status: 400, headers });
        }
        if (durationSec < Math.max(2, Math.floor(score * 0.35))) {
          return new Response(JSON.stringify({ error: 'Implausible run duration' }), { status: 400, headers });
        }

        await env.DB.prepare(
          `INSERT INTO scores (nickname, score, max_combo, char_id, mode, date_key)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
          .bind(nickname, score, maxCombo, charId, mode, dateKey)
          .run();

        const rankRow =
          mode === 'daily'
            ? await env.DB.prepare(
                `SELECT COUNT(*) + 1 AS rank FROM scores WHERE mode = 'daily' AND date_key = ? AND score > ?`
              )
                .bind(dateKey, score)
                .first<{ rank: number }>()
            : await env.DB.prepare(`SELECT COUNT(*) + 1 AS rank FROM scores WHERE score > ?`)
                .bind(score)
                .first<{ rank: number }>();

        console.log(JSON.stringify({ event: 'lb_score_saved', mode, dateKey, score, charId }));
        return new Response(JSON.stringify({ ok: true, rank: rankRow?.rank ?? 1 }), { status: 201, headers });
      } catch (err) {
        console.error(JSON.stringify({ event: 'lb_post_error', error: String(err) }));
        return new Response(JSON.stringify({ error: 'Invalid request' }), { status: 400, headers });
      }
    }

    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers });
  }
};
