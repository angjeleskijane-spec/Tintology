import { CONTENT_KEY, json, requireAdmin, type Env } from '../_shared';
import { DEFAULT_CONTENT } from '../site-content';

export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const kv = context.env.CONTENT_KV;
  if (kv) {
    try {
      const stored = await kv.get(CONTENT_KEY);
      if (stored) return json(JSON.parse(stored));
    } catch { /* fall back to defaults */ }
  }
  return json(DEFAULT_CONTENT);
}

export async function onRequestPut(context: { request: Request; env: Env }): Promise<Response> {
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const kv = context.env.CONTENT_KV;
  if (!kv) return json({ error: 'Нема поврзано Cloudflare KV (CONTENT_KV). Додади KV namespace во Cloudflare.' }, 503);
  let body: unknown;
  try { body = await context.request.json(); } catch { return json({ error: 'Невалиден JSON.' }, 400); }
  // Keep known top-level shape; store the full object the admin sends back.
  await kv.put(CONTENT_KEY, JSON.stringify(body));
  return json(body);
}
