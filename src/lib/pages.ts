import type { SupabaseClient } from '@supabase/supabase-js';

/** Una página suelta del blog, fuera de la lista de artículos. */
export interface Page {
  title: string;
  /** HTML ya limpio (ver src/lib/html.ts). */
  content: string;
}

export const ABOUT_SLUG = 'sobre-mi';

export async function getPage(supabase: SupabaseClient | null, slug: string): Promise<Page | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('pages').select('title, content').eq('slug', slug).maybeSingle();
  if (error) console.error('[pages] No se pudo leer la página:', error.message);
  return data ?? null;
}
