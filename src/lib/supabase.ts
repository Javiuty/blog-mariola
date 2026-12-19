import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import { env } from './env';

/**
 * La clave secreta se salta todos los permisos de la base de datos: no debe
 * usarse nunca en la web. Si alguien la pone por error, el blog no se conecta.
 */
function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  try {
    return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role';
  } catch {
    return false;
  }
}

const secretKeyInUse = Boolean(env.SUPABASE_KEY && isSecretKey(env.SUPABASE_KEY));
if (secretKeyInUse) {
  console.error(
    '[supabase] SUPABASE_KEY contiene la clave SECRETA. Pon la clave pública (empieza por "sb_publishable_"). El blog seguirá desconectado hasta entonces.',
  );
}

export const supabaseConfigured = Boolean(env.SUPABASE_URL && env.SUPABASE_KEY) && !secretKeyInUse;

/** Cubo de Supabase Storage donde se guardan las fotos de los artículos. */
export const IMAGE_BUCKET = 'imagenes';

/**
 * Cliente de Supabase ligado a las cookies de una petición. La sesión vive en
 * cookies, así que hay que crear uno por petición (lo hace el middleware).
 */
export function createSupabase(request: Request, cookies: AstroCookies, responseHeaders: Headers) {
  if (!supabaseConfigured || !env.SUPABASE_URL || !env.SUPABASE_KEY) return null;

  return createServerClient(env.SUPABASE_URL, env.SUPABASE_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('Cookie') ?? '').map(({ name, value }) => ({
          name,
          value: value ?? '',
        }));
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value, options } of cookiesToSet) {
          cookies.set(name, value, { path: '/', ...options } as Parameters<AstroCookies['set']>[2]);
        }
        // Cabeceras anticaché: evitan que un proxy guarde una respuesta con Set-Cookie.
        for (const [key, headerValue] of Object.entries(headers ?? {})) {
          responseHeaders.set(key, headerValue);
        }
      },
    },
  });
}
