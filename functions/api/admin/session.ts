import { isAdmin, json, type Env } from '../_shared';

export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const authenticated = await isAdmin(context.request, context.env);
  return json({ authenticated });
}
