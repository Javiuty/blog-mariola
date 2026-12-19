# Escribiendo con tiza

Hecho con [Astro](https://astro.build) y Tailwind; los
artículos, las fotos y el inicio de sesión viven en [Supabase](https://supabase.com).

- `/` y `/articulos`: el blog público.
- `/login`: acceso a la edicción.
- `/edicion`: «Mis textos» y el editor. Solo con sesión iniciada.

## Desarrollo

Sin `.env` el blog arranca igual, pero vacío y sin poder entrar.

## Preparar Supabase (una sola vez)

1. Crea un proyecto en [supabase.com](https://supabase.com/dashboard).
2. **SQL Editor** → pega y ejecuta `supabase/schema.sql`. Crea la tabla de
   artículos, los permisos y el almacén de fotos. Si quieres textos de ejemplo,
   ejecuta después `supabase/seed.sql`.
3. **Authentication → Users → Add user**: crea la cuenta de usuario con su
   correo y una contraseña provisional, marcando *Auto Confirm User*.
4. Dale permiso para escribir. En **SQL Editor**, con su correo:

   ```sql
   insert into public.autores (user_id)
   select id from auth.users where email = 'correo-de-ejemplo@ejemplo.com';
   ```

5. **Authentication → Sign In / Providers**: desactiva *Allow new users to sign
   up*. Nadie más necesita cuenta. (Aunque se quedara activado, solo quien esté
   en `autores` puede escribir.)
6. **Authentication → URL Configuration**: pon en *Site URL* la dirección del
   blog (la misma que `SITE_URL`).
7. **Authentication → Emails → Reset Password**: cambia el enlace de la
   plantilla para que «He olvidado mi contraseña» funcione:

   ```html
   <a href="{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=recovery">Elegir contraseña nueva</a>
   ```

8. **Project Settings → API Keys**: copia la URL del proyecto y la clave
   pública (*publishable*) a `.env`.

## Publicar en el VPS

```sh
cp .env.example .env 
docker compose up -d --build
```

## Dónde está cada cosa

| Ruta | Qué hay |
| --- | --- |
| `src/consts.ts` | Título, descripción y nombre de la autora |
| `src/styles/global.css` | Colores, tipografías y estilo del texto |
| `src/pages/edicion/[id].astro` | El editor |
| `src/lib/save-post.ts` | Cómo se guarda un artículo (limpieza del HTML, dirección) |
| `src/middleware.ts` | Qué rutas piden sesión |
| `supabase/schema.sql` | Tablas y permisos de la base de datos |
