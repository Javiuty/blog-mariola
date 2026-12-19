import type { APIRoute } from 'astro';

// Cerrar sesión. Solo por POST (un formulario), para que un simple enlace no pueda hacerlo.
export const POST: APIRoute = async ({ locals, redirect }) => {
  await locals.supabase?.auth.signOut();
  return redirect('/');
};
