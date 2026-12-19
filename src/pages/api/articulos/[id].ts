import type { APIRoute } from 'astro';
import { parsePostInput, savePost } from '../../../lib/save-post';

// Guardar cambios en un artículo.
export const PUT: APIRoute = async ({ params, request, locals }) => {
  const body = await request.json().catch(() => null);
  const result = await savePost(locals.supabase!, params.id!, parsePostInput(body));
  return Response.json(result, { status: result.ok ? 200 : result.status });
};

// Borrar un artículo para siempre.
export const DELETE: APIRoute = async ({ params, locals }) => {
  const { data, error } = await locals.supabase!.from('posts').delete().eq('id', params.id!).select('id');

  if (error || data.length === 0) {
    return Response.json({ ok: false, error: 'No se ha podido borrar.' }, { status: error ? 500 : 404 });
  }
  return Response.json({ ok: true });
};
