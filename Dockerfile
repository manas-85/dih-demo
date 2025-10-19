# Use the official Node.js 18 Alpine image as base
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Install required packages in a single layer
RUN apk add --no-cache libc6-compat && \
    corepack enable pnpm
WORKDIR /app

# Copy package files for better layer caching
COPY package.json pnpm-lock.yaml ./
# Install dependencies with optimizations
RUN pnpm config set store-dir /app/.pnpm-store && \
    pnpm config set "@fortawesome:registry" https://npm.fontawesome.com/ && \
    pnpm config set "//npm.fontawesome.com/:_authToken" B02BE582-50E7-4862-BA30-61282E45D5DD && \
    pnpm install --no-frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.pnpm-store ./.pnpm-store

# Copy source code
COPY . .

# Enable pnpm and configure store for builder stage
RUN corepack enable pnpm && \
    pnpm config set store-dir /app/.pnpm-store

# Set environment variables for QA build
ENV NODE_ENV=production \
    TARGET_ENV=qa \
    NEXT_PUBLIC_ENV=qa \
    NEXT_TELEMETRY_DISABLED=1

# Install env-cmd and build in a single layer
RUN pnpm install --save-dev env-cmd && \
    pnpm run build:qa && \
    rm -rf .pnpm-store

# Production image with minimal footprint
FROM node:18-alpine AS runner
WORKDIR /app

# Install only runtime dependencies
RUN apk add --no-cache dumb-init && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Create required directories with proper permissions for the nextjs user
RUN mkdir -p /app/log /app/.next && \
    chown -R nextjs:nodejs /app/log /app/.next

# Set environment variables
ENV NODE_ENV=production \
    TARGET_ENV=qa \
    NEXT_PUBLIC_ENV=qa \
    PORT=3000 \
    HOSTNAME="0.0.0.0" \
    NEXT_TELEMETRY_DISABLED=1 \
    ENABLE_FILE_LOGGING=true \
    LOG_LEVEL=info

# Copy built application with proper ownership
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.well-known ./public/.well-known
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy environment file
COPY --chown=nextjs:nodejs .env.qa ./.env.qa

# .next directory already created above with proper permissions

USER nextjs

EXPOSE 3000

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
