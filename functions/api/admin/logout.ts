import { json, sessionCookieHeader } from '../_shared';

export async function onRequestPost(): Promise<Response> {
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookieHeader('', 0) });
}
