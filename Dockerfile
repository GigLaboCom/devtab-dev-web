# The site's image: the built Astro site and its Node server
# (dist/server/entry.mjs), listening on port 4321.
#
# Build-time values are build arguments, given by .github/workflows/image.yml
# from the repository's Actions variables (docs/server.md, "The site's image");
# none is written here. They are public: every page carries them. The
# server's runtime values (deploy/web.env.example: the API's address, the
# Supabase project, the extension ids…) are not baked in: the deployment
# sets them as environment variables.

ARG NODE_VERSION=22.23.4

FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile
COPY . .
ARG SITE_URL
ARG PUBLIC_GA_ID=""
ARG PUBLIC_GTM_ID=""
ARG PUBLIC_LEGAL_NAME=""
ARG PUBLIC_LEGAL_ADDRESS=""
ARG PUBLIC_LEGAL_REPRESENTATIVE=""
ARG PUBLIC_LEGAL_EMAIL=""
ARG DEVTAB_BUILD_DRAFTS=""
RUN test -n "$SITE_URL" || { echo "SITE_URL is required" >&2; exit 1; }
RUN SITE_URL="$SITE_URL" PUBLIC_GA_ID="$PUBLIC_GA_ID" PUBLIC_GTM_ID="$PUBLIC_GTM_ID" \
    PUBLIC_LEGAL_NAME="$PUBLIC_LEGAL_NAME" PUBLIC_LEGAL_ADDRESS="$PUBLIC_LEGAL_ADDRESS" \
    PUBLIC_LEGAL_REPRESENTATIVE="$PUBLIC_LEGAL_REPRESENTATIVE" PUBLIC_LEGAL_EMAIL="$PUBLIC_LEGAL_EMAIL" \
    DEVTAB_BUILD_DRAFTS="$DEVTAB_BUILD_DRAFTS" pnpm build
# The server's own dependencies only.
RUN rm -rf node_modules && pnpm install --frozen-lockfile --prod --ignore-scripts

FROM node:${NODE_VERSION}-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY --from=build --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:4321/ || exit 1
CMD ["node", "dist/server/entry.mjs"]
