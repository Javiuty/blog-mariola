import type { SupabaseClient } from '@supabase/supabase-js';
import { cleanHtml, readingMinutes, slugify } from './html';

/** Lo que envía el editor al guardar. */
export interface PostInput {
  title: string;
  description: string;
  content: string;
  tags: string[];
  published: boolean;
}

export type SaveResult =
  | { ok: true; id: string; slug: string; published: boolean }
  | { ok: false; status: number; error: string };

const asText = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Valida y normaliza el JSON que llega del navegador. */
export function parsePostInput(body: unknown): PostInput {
  const raw = (body ?? {}) as Record<string, unknown>;
  const tags = Array.isArray(raw.tags) ? raw.tags : [];

  return {
    title: asText(raw.title, 200),
    description: asText(raw.description, 400),
    content: typeof raw.content === 'string' ? raw.content : '',
    tags: [...new Set(tags.map((tag) => asText(tag, 40)).filter(Boolean))].slice(0, 8),
    published: raw.published === true,
  };
}

/** Busca una dirección libre: "mi-texto", "mi-texto-2", "mi-texto-3"… */
async function freeSlug(supabase: SupabaseClient, title: string, ownId: string | null): Promise<string> {
  const base = slugify(title) || 'sin-titulo';
  const { data } = await supabase.from('posts').select('id, slug').like('slug', `${base}%`);
  const taken = new Set((data ?? []).filter((row) => row.id !== ownId).map((row) => row.slug));

  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/**
 * Crea (id = null) o actualiza un artículo. Los permisos los decide la base de
 * datos (RLS): si quien guarda no es la autora, Supabase rechaza la escritura.
 */
export async function savePost(supabase: SupabaseClient, id: string | null, input: PostInput): Promise<SaveResult> {
  if (input.published && !input.title) {
    return { ok: false, status: 400, error: 'Ponle un título antes de publicarlo.' };
  }

  let existing: { slug: string; published_at: string | null } | null = null;
  if (id) {
    const { data } = await supabase.from('posts').select('slug, published_at').eq('id', id).maybeSingle();
    if (!data) return { ok: false, status: 404, error: 'Este texto ya no existe.' };
    existing = data;
  }

  const content = cleanHtml(input.content);
  const now = new Date().toISOString();

  const values = {
    title: input.title,
    description: input.description,
    content,
    tags: input.tags,
    minutes: readingMinutes(content),
    published: input.published,
    // La dirección se fija la primera vez que se publica: así los enlaces que
    // ya circulan no se rompen aunque luego cambie el título.
    slug: existing?.published_at ? existing.slug : await freeSlug(supabase, input.title, id),
    published_at: existing?.published_at ?? (input.published ? now : null),
    updated_at: now,
  };

  const query = id ? supabase.from('posts').update(values).eq('id', id) : supabase.from('posts').insert(values);
  const { data, error } = await query.select('id, slug, published').maybeSingle();

  if (error || !data) {
    if (error) console.error('[posts] No se pudo guardar:', error.message);
    const denied = !error || error.code === '42501';
    return {
      ok: false,
      status: denied ? 403 : 500,
      error: denied ? 'Esta cuenta no tiene permiso para escribir en el blog.' : 'No se ha podido guardar. Prueba otra vez.',
    };
  }

  return { ok: true, id: data.id, slug: data.slug, published: data.published };
}
