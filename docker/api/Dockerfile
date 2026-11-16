# syntax=docker/dockerfile:1
#
# GameRadar API (NestJS 12, ESM). Build context = repository root:
#   docker build -f docker/api/Dockerfile -t gameradar-api .
#
# Base image: node:24-slim (Debian, glibc) instead of node:24-alpine (musl).
# The native modules planned for the API (argon2, sharp) ship prebuilt glibc
# binaries as first-class targets; with musl they either need extra prebuilds,
# or a compiler toolchain (python3, make, g++) in the image. slim runs them
# without build tools, the size difference to alpine is acceptable.

ARG NODE_VERSION=24

# ---------------------------------------------------------------- deps
# All workspace manifests + lockfile first: this layer is only rebuilt when
# dependencies change, not on every source change.
FROM node:${NODE_VERSION}-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY e2e/package.json e2e/package.json
RUN --mount=type=cache,target=/root/.npm npm ci

# ---------------------------------------------------------------- build
# @gameradar/shared MUST be built before the API (the API imports its dist).
FROM deps AS build
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @gameradar/shared \
    && npm run build -w @gameradar/api

# ---------------------------------------------------------------- prod-deps
# Production dependencies of api + shared only (no dev tools, no web/e2e).
FROM node:${NODE_VERSION}-slim AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY e2e/package.json e2e/package.json
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev -w @gameradar/api -w @gameradar/shared
# node_modules/@gameradar/shared is a workspace symlink to packages/shared,
# so the built shared package must sit at the same relative path.
COPY --from=build /app/packages/shared/dist packages/shared/dist
COPY --from=build /app/apps/api/dist apps/api/dist

# ---------------------------------------------------------------- runtime
FROM node:${NODE_VERSION}-slim AS runtime
ENV NODE_ENV=production \
    API_PORT=3000 \
    UPLOAD_DIR=/data/uploads
WORKDIR /app/apps/api
COPY --from=prod-deps --chown=root:root /app /app
# Upload directory owned by the unprivileged user; a named volume mounted
# here inherits this ownership on first use.
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 3000
# slim has neither curl nor wget: probe with Node's built-in fetch.
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.API_PORT||3000)+'/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "dist/main.js"]
