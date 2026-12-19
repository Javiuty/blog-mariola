import type { APIRoute } from 'astro';
import { IMAGE_BUCKET } from '../../lib/supabase';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const MAX_BYTES = 5 * 1024 * 1024;

// Sube una foto al almacenamiento de Supabase y devuelve su dirección pública.
export const POST: APIRoute = async ({ request, locals }) => {
  const supabase = locals.supabase!;
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');

  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: 'No ha llegado ninguna foto.' }, { status: 400 });
  }

  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return Response.json({ ok: false, error: 'Ese archivo no es una foto (vale JPG, PNG, WebP o GIF).' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: 'La foto pesa demasiado (máximo 5 MB).' }, { status: 400 });
  }

  const path = `${locals.user!.id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, { contentType: file.type });

  if (error) {
    console.error('[imagen] No se pudo subir:', error.message);
    return Response.json({ ok: false, error: 'No se ha podido subir la foto. Prueba otra vez.' }, { status: 500 });
  }

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
  return Response.json({ ok: true, url: data.publicUrl });
};
