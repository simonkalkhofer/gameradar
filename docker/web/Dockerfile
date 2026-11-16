# syntax=docker/dockerfile:1
#
# GameRadar web server: static SPA + reverse proxy (api, socket.io, tiles).
# Build context = repository root:
#   docker build -f docker/web/Dockerfile -t gameradar-web .

ARG NODE_VERSION=24

# ---------------------------------------------------------------- deps
FROM node:${NODE_VERSION}-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY e2e/package.json e2e/package.json
RUN --mount=type=cache,target=/root/.npm npm ci

# ---------------------------------------------------------------- build
# @gameradar/shared MUST be built before the web app.
FROM deps AS build
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build -w @gameradar/shared \
    && npm run build -w @gameradar/web

# ---------------------------------------------------------------- runtime
# nginx-unprivileged: runs as user "nginx" (non-root), listens on 8080,
# writes pid/temp files to /tmp. Needs no extra capabilities.
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
COPY docker/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/web/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD ["wget", "-q", "--spider", "http://127.0.0.1:8080/healthz"]
