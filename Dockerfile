# Stage 1: Build environment
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package manifests
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source & assets
COPY . .

# Run linting, pipeline integrity check, and production build
RUN npm run lint && \
    node scripts/verify-arcade-pipeline.mjs && \
    npm run build

# Stage 2: Lightweight Nginx runtime
FROM nginx:alpine-slim AS runner

LABEL maintainer="Ujang <devops@pixelcoder.local>" \
      app="pixelcoder" \
      version="2.0.0"

# Remove default nginx HTML files
RUN rm -rf /usr/share/nginx/html/*

# Copy built distribution files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Permissions hardening
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chmod -R 755 /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/healthz || exit 1

USER nginx

CMD ["nginx", "-g", "daemon off;"]
