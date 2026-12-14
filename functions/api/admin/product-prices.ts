import { json, PRODUCT_PRICES_KEY, requireAdmin, type Env } from '../_shared';

// Older saved records used different field names; normalize them on read/write.
function normalizePrices(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, unknown> = {};
  for (const [id, value] of Object.entries(raw as Record<string, any>)) {
    if (!value || typeof value !== 'object') { out[id] = value; continue; }
    const v: Record<string, any> = { ...value };
    if (v.purchasePriceRSD === undefined && v.cfsRegularPriceRSD !== undefined) v.purchasePriceRSD = v.cfsRegularPriceRSD;
    if (v.purchasePrice === undefined && v.cfsRegularPrice !== undefined) v.purchasePrice = v.cfsRegularPrice;
    delete v.cfsRegularPriceRSD;
    delete v.cfsRegularPrice;
    out[id] = v;
  }
  return out;
}

export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  const kv = context.env.CONTENT_KV;
  if (kv) {
    try {
      const stored = await kv.get(PRODUCT_PRICES_KEY);
      if (stored) return json(normalizePrices(JSON.parse(stored)));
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
  const normalized = normalizePrices(body);
  await kv.put(PRODUCT_PRICES_KEY, JSON.stringify(normalized));
  return json(normalized);
}
