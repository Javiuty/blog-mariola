import type { EmailOtpType } from '@supabase/supabase-js';
import type { APIRoute } from 'astro';

// Destino del enlace que llega por correo al recuperar la contraseña. Canjea
// el código de un solo uso por una sesión y lleva a elegir contraseña nueva.
export const GET: APIRoute = async ({ url, locals, redirect }) => {
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;

  if (locals.supabase && tokenHash && type) {
    const { error } = await locals.supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return redirect('/nueva-contrasena');
  }

  return redirect('/login?enlace-caducado');
};
