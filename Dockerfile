# Supertext Translation for Shopify: the app backend (runs on Railway).
FROM node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5
RUN apk add --no-cache openssl

WORKDIR /app
EXPOSE 3000

COPY package.json package-lock.json ./
RUN npm ci && npm cache clean --force

COPY . .
RUN npx prisma generate && npm run build && npm prune --omit=dev

ENV NODE_ENV=production
# Not as root: the app only writes the database URL to /tmp at start.
USER node
# Applies database migrations, then starts the server directly (exec, not through npm or npx):
# on a redeploy Railway stops the old container with SIGTERM; react-router-serve closes cleanly
# (exit 0), npm would report the signal as a failed command ("Deploy Crashed" emails).
# start.mjs --prepare writes the app database's URL (DATABASE_URL points at the shared server).
CMD ["sh", "-c", "node scripts/start.mjs --prepare /tmp/database-url && DATABASE_URL=\"$(cat /tmp/database-url)\" && rm -f /tmp/database-url && export DATABASE_URL && exec ./node_modules/.bin/react-router-serve ./build/server/index.js"]
