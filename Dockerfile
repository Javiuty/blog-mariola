# ── Construcción ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@12

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
# El dominio se fija al construir (ver astro.config.mjs).
ARG SITE_URL
ENV SITE_URL=$SITE_URL
RUN pnpm build && pnpm prune --prod

# ── Servidor ─────────────────────────────────────────────────────────────────
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321

COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

USER node
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]
