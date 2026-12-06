// Shared helpers for the Cloudflare Pages admin API.
// Nothing here stores or returns the admin password. Sessions are
// self-contained HMAC-signed tokens (no server-side session storage).

export interface Env {
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  CONTENT_KV?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
  };
}

export const SESSION_COOKIE = 'tintology_admin';
export const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
export const CONTENT_KEY = 'site-content';
export const PRODUCT_PRICES_KEY = 'product-prices';
const PASSWORD_PLACEHOLDER = 'CHANGE_THIS_TO_A_LONG_RANDOM_PASSWORD';

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

/** Constant-time string compare to avoid timing attacks on credentials. */
export function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  const len = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < len; i++) diff |= (ba[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export function adminConfigured(env: Env): boolean {
  const user = env.ADMIN_USERNAME || '';
  const pass = env.ADMIN_PASSWORD || '';
  return Boolean(user && pass && pass !== PASSWORD_PLACEHOLDER);
}

export function credentialsMatch(env: Env, username: unknown, password: unknown): boolean {
  if (!adminConfigured(env)) return false;
  return safeEqual(String(username ?? ''), env.ADMIN_USERNAME || '') &&
    safeEqual(String(password ?? ''), env.ADMIN_PASSWORD || '');
}

// ---------- self-contained signed session token ----------

function b64urlEncode(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecodeToString(s: string): string {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return atob(b64);
}

function sessionSecret(env: Env): string {
  return env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || 'tintology-admin-session';
}

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return b64urlEncode(new Uint8Array(sig));
}

export async function createSessionToken(env: Env, username: string): Promise<string> {
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({
    u: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  })));
  const sig = await hmac(sessionSecret(env), payload);
  return `${payload}.${sig}`;
}

export async function verifySessionToken(env: Env, token: string | null): Promise<boolean> {
  if (!token || !adminConfigured(env)) return false;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  let expected: string;
  try {
    expected = await hmac(sessionSecret(env), payload);
  } catch {
    return false;
  }
  if (!safeEqual(sig, expected)) return false;
  try {
    const data = JSON.parse(b64urlDecodeToString(payload)) as { exp?: number };
    if (typeof data.exp !== 'number' || data.exp < Math.floor(Date.now() / 1000)) return false;
  } catch {
    return false;
  }
  return true;
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return null;
}

export async function isAdmin(request: Request, env: Env): Promise<boolean> {
  return verifySessionToken(env, readCookie(request, SESSION_COOKIE));
}

export async function requireAdmin(request: Request, env: Env): Promise<Response | null> {
  if (!adminConfigured(env)) return json({ error: 'Администраторската најава не е конфигурирана.' }, 503);
  if (!(await isAdmin(request, env))) return json({ error: 'Не сте најавени.' }, 401);
  return null;
}

export function sessionCookieHeader(token: string, maxAgeSeconds: number): string {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Secure; Path=/; Max-Age=${maxAgeSeconds}`;
}
