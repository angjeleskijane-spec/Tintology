import { json, PRODUCT_PRICES_KEY, requireAdmin, type Env } from '../_shared';

export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const kv = context.env.CONTENT_KV;
  if (kv) {
    try {
      const stored = await kv.get(PRODUCT_PRICES_KEY);
      if (stored) return json(JSON.parse(stored));
    } catch { /* ignore */ }
  }
  return json({});
}

export async function onRequestPut(context: { request: Request; env: Env }): Promise<Response> {
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const kv = context.env.CONTENT_KV;
  if (!kv) return json({ error: 'Нема поврзано Cloudflare KV (CONTENT_KV).' }, 503);
  let body: unknown;
  try { body = await context.request.json(); } catch { return json({ error: 'Невалиден JSON.' }, 400); }
  await kv.put(PRODUCT_PRICES_KEY, JSON.stringify(body));
  return json(body ?? {});
}
