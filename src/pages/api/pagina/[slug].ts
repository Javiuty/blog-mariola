import type { APIRoute } from 'astro';
import { cleanHtml } from '../../../lib/html';
import { ABOUT_SLUG } from '../../../lib/pages';

// Guardar una página suelta. De momento solo existe «Sobre mí».
export const PUT: APIRoute = async ({ params, request, locals }) => {
  if (params.slug !== ABOUT_SLUG) {
    return Response.json({ ok: false, error: 'Esa página no existe.' }, { status: 404 });
  }

  const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const values = {
    slug: ABOUT_SLUG,
    title: typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '',
    content: cleanHtml(typeof body.content === 'string' ? body.content : ''),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await locals.supabase!.from('pages').upsert(values).select('slug').maybeSingle();

  if (error || !data) {
    if (error) console.error('[pages] No se pudo guardar:', error.message);
    return Response.json({ ok: false, error: 'No se ha podido guardar. Prueba otra vez.' }, { status: 500 });
  }
  return Response.json({ ok: true, id: ABOUT_SLUG, slug: ABOUT_SLUG, published: true });
};
