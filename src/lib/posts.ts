import type { SupabaseClient } from '@supabase/supabase-js';

/** Un artículo publicado, tal como lo usan las páginas públicas. */
export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  /** Minutos de lectura estimados (se calculan al guardar). */
  minutes: number;
  date: Date;
  /** Número de hoja, por orden de publicación: 001, 002… */
  number: string;
}

/** Fila completa de la tabla `posts`, borradores incluidos. Solo para el editor. */
export interface PostRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  tags: string[];
  minutes: number;
  published: boolean;
  published_at: string | null;
  updated_at: string;
}

type Client = SupabaseClient | null;

const LIST_COLUMNS = 'id, slug, title, description, tags, minutes, published_at';

/** Todos los artículos publicados, del más reciente al más antiguo. */
export async function getPosts(supabase: Client): Promise<Post[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('posts')
    .select(LIST_COLUMNS)
    .eq('published', true)
    .order('published_at', { ascending: false });

  if (error) {
    console.error('[posts] No se pudieron leer los artículos:', error.message);
    return [];
  }

  return data.map((row, i) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    tags: row.tags ?? [],
    minutes: row.minutes,
    date: new Date(row.published_at),
    number: String(data.length - i).padStart(3, '0'),
  }));
}

/** El texto (HTML ya limpio) de un artículo publicado. */
export async function getPostContent(supabase: Client, id: string): Promise<string> {
  if (!supabase) return '';
  const { data } = await supabase.from('posts').select('content').eq('id', id).eq('published', true).maybeSingle();
  return data?.content ?? '';
}

const dateFormat = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Madrid',
});

export const formatDate = (date: Date) => dateFormat.format(date);

const yearFormat = new Intl.DateTimeFormat('es-ES', { year: 'numeric', timeZone: 'Europe/Madrid' });

export const yearOf = (date: Date) => Number(yearFormat.format(date));
