import type { APIRoute } from 'astro';
import { parsePostInput, savePost } from '../../../lib/save-post';

// Crear un artículo nuevo. El middleware garantiza que hay sesión.
export const POST: APIRoute = async ({ request, locals }) => {
  const body = await request.json().catch(() => null);
  const result = await savePost(locals.supabase!, null, parsePostInput(body));
  return Response.json(result, { status: result.ok ? 201 : result.status });
};
