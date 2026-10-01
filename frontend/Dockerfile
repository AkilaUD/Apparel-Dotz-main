# syntax=docker/dockerfile:1

FROM node:20-alpine AS build
WORKDIR /app

# Install from the lockfile only, so this layer caches until dependencies actually change.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

# nginx itself does not read environment variables, but the official image runs envsubst over
# /etc/nginx/templates/*.template at startup. That is how API_UPSTREAM reaches proxy_pass.
# The default matches the docker-compose service name and port so the stack works with no build
# argument at all; docker-compose passes the same value explicitly for clarity.
ENV API_UPSTREAM="http://backend:8080"

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
# Copied verbatim rather than templated: it is pulled in with `include` from several locations.
COPY nginx/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1
