# =============================================================================
# Connecto AI — Frontend Dockerfile (multi-stage)
# =============================================================================

# ---- Stage 1: dependency installer ----
FROM node:22-alpine AS deps

WORKDIR /app

# Copy manifests only to maximise layer cache reuse
COPY frontend/package.json frontend/package-lock.json* ./

RUN npm ci --omit=dev


# ---- Stage 2: builder ----
FROM node:22-alpine AS builder

WORKDIR /app

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy full frontend source
COPY frontend/ .

# Build-time env vars (non-secret — these are baked into the JS bundle)
ARG NEXT_PUBLIC_API_URL=http://localhost:8000
ARG NEXT_PUBLIC_APP_NAME="Connecto AI"

ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_APP_NAME=${NEXT_PUBLIC_APP_NAME}

# Disable Next.js telemetry in CI/Docker
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build


# ---- Stage 3: production runner ----
FROM node:22-alpine AS production

WORKDIR /app

# Security: run as non-root user
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# Copy only the production artefacts from the builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV NEXT_TELEMETRY_DISABLED=1

HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=5 \
    CMD wget -qO- http://localhost:3000 || exit 1

CMD ["node", "server.js"]
