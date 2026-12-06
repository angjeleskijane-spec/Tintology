import { adminConfigured, createSessionToken, credentialsMatch, json, sessionCookieHeader, SESSION_TTL_SECONDS, type Env } from '../_shared';

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;
  if (!adminConfigured(env)) {
    return json({ error: 'Администраторската најава не е конфигурирана. Постави ADMIN_USERNAME и ADMIN_PASSWORD во Cloudflare.' }, 503);
  }
  let body: { username?: unknown; password?: unknown } = {};
  try { body = await request.json(); } catch { /* empty body */ }
  const username = body.username;
  if (!credentialsMatch(env, username, body.password)) {
    return json({ error: 'Неточно корисничко име или лозинка.' }, 401);
  }
  const token = await createSessionToken(env, String(username ?? ''));
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookieHeader(token, SESSION_TTL_SECONDS) });
}
