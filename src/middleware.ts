import { defineMiddleware } from 'astro:middleware';
import { createSupabase } from './lib/supabase';

/** Rutas que exigen sesión iniciada. */
const PRIVATE = [/^\/edicion(\/|$)/, /^\/api\//, /^\/nueva-contrasena\/?$/];

export const onRequest = defineMiddleware(async (context, next) => {
  const responseHeaders = new Headers();
  const supabase = createSupabase(context.request, context.cookies, responseHeaders);

  context.locals.supabase = supabase;
  context.locals.user = null;

  // Solo se consulta a Supabase si el navegador trae una cookie de sesión.
  // getUser() la verifica contra el servidor de autenticación: una cookie
  // falsificada no pasa de aquí.
  const hasSessionCookie = /(?:^|;\s*)sb-[^=;]*-auth-token/.test(context.request.headers.get('Cookie') ?? '');
  if (supabase && hasSessionCookie) {
    const { data } = await supabase.auth.getUser();
    context.locals.user = data.user ?? null;
  }

  const { pathname } = context.url;
  if (!context.locals.user && PRIVATE.some((route) => route.test(pathname))) {
    if (pathname.startsWith('/api/')) {
      return Response.json({ error: 'Tu sesión ha caducado. Vuelve a entrar.' }, { status: 401 });
    }
    return context.redirect(`/login?volver=${encodeURIComponent(pathname)}`);
  }

  const response = await next();
  responseHeaders.forEach((value, key) => response.headers.set(key, value));
  return response;
});
