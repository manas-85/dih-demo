# Multi-Environment Deployment Guide

This guide explains how to set up and deploy the Augment-UI application across multiple environments (QA and Production) with proper environment variable
management.

## Table of Contents

1. [Overview](#overview)
2. [Environment Setup](#environment-setup)
3. [Environment Variables](#environment-variables)
4. [Build and Deployment](#build-and-deployment)
5. [CI/CD Integration](#cicd-integration)
6. [Troubleshooting](#troubleshooting)

## Overview

The application supports three main environments:

- **Development**: Local development with `.env.local` overrides
- **QA**: Testing environment with `.env.qa` configuration
- **Production**: Live environment with `.env.production` configuration

### Environment Loading Priority

1. `.env.local` (highest priority - always loaded for overrides)
2. `.env.qa` or `.env.production` (based on TARGET_ENV)
3. Default Next.js environment loading

## Environment Setup

### 1. Create Environment Files

```bash
# Create QA environment file
npm run env:setup:qa

# Create Production environment file
npm run env:setup:prod
```

This will create `.env.qa` and `.env.production` files from the example templates.

### 2. Configure Environment Variables

Edit the created environment files with your actual values:

#### QA Environment (`.env.qa`)

```bash
# Update these values for your QA environment
NEXT_PUBLIC_API_URL=https://api-qa.yourdomain.com
NEXT_PUBLIC_APP_URL=https://qa.yourdomain.com
JWT_SECRET=your-qa-jwt-secret
NEXTAUTH_SECRET=your-qa-nextauth-secret
DATABASE_URL=postgresql://qa_user:qa_password@qa-db.yourdomain.com:5432/augment_qa
```

#### Production Environment (`.env.production`)

```bash
# Update these values for your production environment
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_APP_URL=https://app.yourdomain.com
JWT_SECRET=your-production-jwt-secret
NEXTAUTH_SECRET=your-production-nextauth-secret
DATABASE_URL=postgresql://prod_user:prod_password@prod-db.yourdomain.com:5432/augment_prod
```

### 3. Validate Environment Configuration

```bash
# Validate QA environment
npm run env:validate:qa

# Validate Production environment
npm run env:validate:prod
```

## Environment Variables

### Required Variables

All environments require these variables:

| Variable               | Description             | Example                         |
| ---------------------- | ----------------------- | ------------------------------- |
| `NODE_ENV`             | Node environment        | `production`                    |
| `NEXT_PUBLIC_ENV`      | Application environment | `qa`, `production`              |
| `NEXT_PUBLIC_APP_NAME` | Application name        | `Augment UI - QA`               |
| `NEXT_PUBLIC_API_URL`  | Backend API URL         | `https://api-qa.yourdomain.com` |
| `JWT_SECRET`           | JWT signing secret      | `your-secret-key`               |
| `NEXTAUTH_SECRET`      | NextAuth.js secret      | `your-nextauth-secret`          |

### Environment-Specific Variables

#### QA Environment

- `NEXT_PUBLIC_APP_URL`: QA application URL
- `NEXT_PUBLIC_WS_URL`: QA WebSocket URL
- `DATABASE_URL`: QA database connection

#### Production Environment

- `NEXT_PUBLIC_APP_URL`: Production application URL
- `NEXT_PUBLIC_WS_URL`: Production WebSocket URL
- `DATABASE_URL`: Production database connection
- `NVD_API_KEY`: NVD API key for security scanning

### Browser-Exposed Variables

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser:

- `NEXT_PUBLIC_ENV`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WS_URL`
- `NEXT_PUBLIC_CDN_URL`
- `NEXT_PUBLIC_FEATURE_FLAGS_ENABLED`
- `NEXT_PUBLIC_DEBUG_MODE`

## Build and Deployment

### Local Development

```bash
# Start development server (uses .env.local)
npm run dev
```

### QA Environment

```bash
# Build for QA
npm run build:qa

# Start QA server
npm run start:qa

# Or build and start in one command
TARGET_ENV=qa NODE_ENV=production npm run build && npm run start
```

### Production Environment

```bash
# Build for Production
npm run build:prod

# Start Production server
npm run start:prod

# Or build and start in one command
TARGET_ENV=production NODE_ENV=production npm run build && npm run start
```

### Docker Deployment

#### QA Environment

```dockerfile
# Dockerfile.qa
FROM node:22-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN TARGET_ENV=qa NODE_ENV=production npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV TARGET_ENV=qa

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

#### Production Environment

```dockerfile
# Dockerfile.production
FROM node:22-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN TARGET_ENV=production NODE_ENV=production npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV TARGET_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
# docker-compose.qa.yml
version: '3.8'

services:
  augment-ui-qa:
    build:
      context: .
      dockerfile: Dockerfile.qa
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - TARGET_ENV=qa
    env_file:
      - .env.qa
    restart: unless-stopped

# docker-compose.production.yml
version: '3.8'

services:
  augment-ui-production:
    build:
      context: .
      dockerfile: Dockerfile.production
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - TARGET_ENV=production
    env_file:
      - .env.production
    restart: unless-stopped
```

## CI/CD Integration

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test
      - run: npm run test:e2e

  build-qa:
    if: github.ref == 'refs/heads/develop'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - run: npm ci
      - run: npm run env:validate:qa
      - run: npm run build:qa

      - name: Deploy to QA
        run: |
          # Your QA deployment commands here
          echo "Deploying to QA environment"

  build-production:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - run: npm ci
      - run: npm run env:validate:prod
      - run: npm run build:prod

      - name: Deploy to Production
        run: |
          # Your production deployment commands here
          echo "Deploying to production environment"
```

### Environment Variables in CI/CD

Store sensitive environment variables in your CI/CD platform's secret management:

#### GitHub Secrets

- `QA_JWT_SECRET`
- `QA_NEXTAUTH_SECRET`
- `QA_DATABASE_URL`
- `PROD_JWT_SECRET`
- `PROD_NEXTAUTH_SECRET`
- `PROD_DATABASE_URL`

#### CI/CD Environment Setup

```yaml
- name: Setup QA Environment
  run: |
    echo "JWT_SECRET=${{ secrets.QA_JWT_SECRET }}" >> .env.qa
    echo "NEXTAUTH_SECRET=${{ secrets.QA_NEXTAUTH_SECRET }}" >> .env.qa
    echo "DATABASE_URL=${{ secrets.QA_DATABASE_URL }}" >> .env.qa

- name: Setup Production Environment
  run: |
    echo "JWT_SECRET=${{ secrets.PROD_JWT_SECRET }}" >> .env.production
    echo "NEXTAUTH_SECRET=${{ secrets.PROD_NEXTAUTH_SECRET }}" >> .env.production
    echo "DATABASE_URL=${{ secrets.PROD_DATABASE_URL }}" >> .env.production
```

## Deployment Strategies

### 1. Blue-Green Deployment

```bash
# Deploy new version to staging
docker-compose -f docker-compose.qa.yml up -d

# Test the staging environment
npm run test:e2e

# Switch production traffic to new version
docker-compose -f docker-compose.production.yml up -d
```

### 2. Rolling Deployment

```bash
# Update production with zero downtime
docker-compose -f docker-compose.production.yml up -d --scale augment-ui-production=2
docker-compose -f docker-compose.production.yml up -d --scale augment-ui-production=1
```

### 3. Canary Deployment

```bash
# Deploy 10% traffic to new version
# Use load balancer configuration to route 10% traffic to new version
# Monitor metrics and gradually increase traffic
```

## Monitoring and Health Checks

### Health Check Endpoint

The application includes a health check endpoint at `/api/health` that validates:

- Environment configuration
- Database connectivity
- External service availability

### Monitoring Setup

```bash
# Check application health
curl https://qa.yourdomain.com/api/health
curl https://app.yourdomain.com/api/health

# Monitor logs
docker logs augment-ui-qa
docker logs augment-ui-production
```

## Troubleshooting

### Common Issues

#### 1. Environment Variables Not Loading

**Problem**: Environment variables are not being loaded correctly.

**Solution**:

```bash
# Check if environment file exists
ls -la .env.qa .env.production

# Validate environment configuration
npm run env:validate:qa
npm run env:validate:prod

# Check TARGET_ENV is set correctly
echo $TARGET_ENV
```

#### 2. Build Failures

**Problem**: Build fails with environment-related errors.

**Solution**:

```bash
# Clear Next.js cache
rm -rf .next

# Rebuild with explicit environment
TARGET_ENV=qa NODE_ENV=production npm run build:qa
```

#### 3. Runtime Errors

**Problem**: Application fails to start or crashes.

**Solution**:

```bash
# Check environment variables are loaded
npm run env:check

# Check logs for specific errors
npm run start:qa 2>&1 | tee qa.log
npm run start:prod 2>&1 | tee prod.log
```

#### 4. Security Headers Issues

**Problem**: CSP or other security headers blocking resources.

**Solution**:

- Check `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WS_URL` are correct
- Verify domains are included in CSP `connect-src` directive
- Update `next.config.js` security headers if needed

### Debug Mode

Enable debug mode for troubleshooting:

```bash
# QA with debug mode
NEXT_PUBLIC_DEBUG_MODE=true npm run start:qa

# Production with debug mode (not recommended)
NEXT_PUBLIC_DEBUG_MODE=true npm run start:prod
```

### Log Analysis

```bash
# View application logs
tail -f log/$(date +%Y-%m-%d-%H).log

# Search for specific errors
grep "ERROR" log/*.log | jq .

# Monitor real-time logs
tail -f log/$(date +%Y-%m-%d-%H).log | jq .
```

## Security Considerations

### Environment File Security

1. **Never commit sensitive files**:

   ```bash
   # Add to .gitignore
   .env.qa
   .env.production
   .env.local
   ```

2. **Use secure secret management** in production
3. **Rotate secrets regularly**
4. **Use different secrets for each environment**

### Production Security

1. **Disable debug mode**: `NEXT_PUBLIC_DEBUG_MODE=false`
2. **Use strong secrets**: Generate cryptographically secure secrets
3. **Enable security scanning**: `npm run security:scan:production`
4. **Monitor for vulnerabilities**: Regular dependency updates

## Best Practices

1. **Environment Parity**: Keep environments as similar as possible
2. **Configuration as Code**: Store configuration in version control
3. **Automated Testing**: Test each environment before deployment
4. **Monitoring**: Set up monitoring and alerting for each environment
5. **Documentation**: Keep deployment documentation up to date
6. **Backup**: Regular backups of production data
7. **Rollback Plan**: Have a rollback strategy for failed deployments

## Support

For questions about multi-environment deployment:

- Check the troubleshooting section above
- Review the environment validation output
- Check application logs for specific errors
- Consult the Next.js documentation for environment variables
- Contact the development team for assistance
