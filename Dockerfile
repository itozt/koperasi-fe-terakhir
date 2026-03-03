# =====================================
# Stage 1: Dependencies (cached layer)
# =====================================
FROM node:20-alpine AS deps

WORKDIR /app

# Install pnpm dan libc6-compat untuk sharp
RUN apk add --no-cache libc6-compat && npm install -g pnpm

# Copy hanya package files untuk leverage caching
COPY package.json pnpm-lock.yaml ./

# Install dependencies dengan cache mount untuk pnpm store
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prefer-offline

# =====================================
# Stage 2: Build
# =====================================
FROM node:20-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy dependencies dari stage sebelumnya
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set env untuk production build
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js (standalone mode dari next.config.js)
RUN pnpm build

# =====================================
# Stage 3: Production Runner (minimal)
# =====================================
FROM node:20-alpine AS runner

WORKDIR /app

# Buat user non-root untuk keamanan
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Set env production
ENV NODE_ENV=production
ENV PORT=4700
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

# Copy public folder first
COPY --from=builder /app/public ./public

# Copy standalone build - ini sudah termasuk server.js dan .next/server
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# Copy static files - PENTING: harus setelah standalone karena akan merge ke .next folder
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy env files jika ada (gunakan wildcard dengan || true untuk handle jika tidak ada)
COPY --chown=nextjs:nodejs .env* ./

USER nextjs

EXPOSE 4700

# Run standalone server (lebih cepat startup)
CMD ["node", "server.js"]
