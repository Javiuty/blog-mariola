// Variables de entorno del servidor. En el VPS llegan por process.env (Docker);
// en desarrollo, Astro las carga del archivo .env en import.meta.env.
export const env = {
  SUPABASE_URL: process.env.SUPABASE_URL ?? import.meta.env.SUPABASE_URL,
  SUPABASE_KEY: process.env.SUPABASE_KEY ?? import.meta.env.SUPABASE_KEY,
  UMAMI_SRC: process.env.UMAMI_SRC ?? import.meta.env.UMAMI_SRC,
  UMAMI_WEBSITE_ID: process.env.UMAMI_WEBSITE_ID ?? import.meta.env.UMAMI_WEBSITE_ID,
} as Record<'SUPABASE_URL' | 'SUPABASE_KEY' | 'UMAMI_SRC' | 'UMAMI_WEBSITE_ID', string | undefined>;
