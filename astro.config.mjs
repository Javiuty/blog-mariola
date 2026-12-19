// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import node from '@astrojs/node';

// Dirección pública del blog (p. ej. https://escribiendocontiza.es). Se lee al
// construir: detrás de Nginx Proxy Manager, Astro solo se fía de las cabeceras
// X-Forwarded-* si el dominio está en esta lista.
try {
  process.loadEnvFile();
} catch {
  // Sin archivo .env: las variables llegan del entorno (Docker).
}
const { SITE_URL } = process.env;
const site = SITE_URL ? new URL(SITE_URL) : undefined;

// https://astro.build/config
export default defineConfig({
  site: site?.origin,
  output: 'server',

  security: {
    allowedDomains: site ? [{ hostname: site.hostname, protocol: site.protocol.replace(':', '') }] : [],
  },

  vite: {
    plugins: [tailwindcss()]
  },

  adapter: node({
    mode: 'standalone'
  })
});
