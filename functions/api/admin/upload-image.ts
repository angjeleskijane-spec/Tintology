import { json, requireAdmin, type Env } from '../_shared';

// Image upload needs persistent blob storage (e.g. Cloudflare R2). Price-list
// editing does not require it. For live, paste an image URL instead.
export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const denied = await requireAdmin(context.request, context.env);
  if (denied) return denied;
  return json({ error: 'Нигде не е поставено место за слики (R2/KV). Залепи URL на слика наместо тоа.' }, 501);
}
