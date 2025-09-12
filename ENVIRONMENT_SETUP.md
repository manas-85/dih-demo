# Environment Setup Guide

This guide explains how to set up and manage environment variables for the Augment UI application across different environments.

## Environment Files

The project includes the following environment files:

- `.env.local` - Local development environment
- `.env.qa` - QA/Testing environment  
- `.env.production` - Production environment
- `.env.example` - Template file with all available variables

## Quick Start

1. **For Local Development:**
   ```bash
   # Copy the example file
   cp .env.example .env.local
   
   # Edit the values as needed
   # The .env.local file is already configured for local development
   ```

2. **For QA Environment:**
   ```bash
   # Copy the QA template
   cp .env.qa .env.qa.local
   
   # Update the values for your QA environment
   ```

3. **For Production:**
   ```bash
   # Copy the production template
   cp .env.production .env.production.local
   
   # Update with your production values
   ```

## Environment Variables Reference

### Core Application Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Node environment | `development`, `production`, `test` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `Augment UI` |
| `NEXT_PUBLIC_VERSION` | Application version | `1.0.0` |
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |
| `NEXT_PUBLIC_WS_URL` | WebSocket URL | `ws://localhost:8000` |
| `NEXT_PUBLIC_CDN_URL` | CDN URL for assets | `http://localhost:3000` |
| `NEXT_PUBLIC_FEATURE_FLAGS_ENABLED` | Enable feature flags | `true`, `false` |

### Authentication & Security

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXTAUTH_URL` | NextAuth.js base URL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | NextAuth.js secret key | `your-secret-key` |
| `JWT_SECRET` | JWT signing secret | `your-jwt-secret` |
| `JWT_EXPIRES_IN` | JWT token expiration | `15m` |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiration | `7d` |
| `CSRF_SECRET` | CSRF protection secret | `your-csrf-secret` |

### API Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `API_TIMEOUT` | API request timeout (ms) | `30000` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (ms) | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

### Logging Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `LOG_LEVEL` | Log level | `debug`, `info`, `warn`, `error` |
| `ENABLE_CONSOLE_LOGGING` | Enable console output | `true`, `false` |
| `MAX_LOG_FILES` | Number of log files to keep | `24` |
| `MAX_LOG_FILE_SIZE` | Max log file size (bytes) | `52428800` |
| `LOG_BUFFER_SIZE` | Log buffer size | `50` |
| `LOG_FLUSH_INTERVAL` | Log flush interval (ms) | `2000` |

### Error Handling

| Variable | Description | Default |
|----------|-------------|---------|
| `ENABLE_GRACEFUL_SHUTDOWN` | Enable graceful shutdown | `false` |
| `MAX_ERRORS_BEFORE_SHUTDOWN` | Max errors before shutdown | `50` |
| `ERROR_COUNT_WINDOW` | Error counting window (ms) | `300000` |
| `CAPTURE_REQUEST_CONTEXT` | Capture request context | `true` |
| `CAPTURE_STACK_TRACES` | Capture stack traces | `true` |
| `MAX_STACK_DEPTH` | Max stack trace depth | `100` |

### Analytics & Monitoring (Optional)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog analytics key | `your-posthog-key` |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog host URL | `https://app.posthog.com` |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry error tracking DSN | `your-sentry-dsn` |

### Database (Optional)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Database connection string | `postgresql://...` |

### Security Scanning (Optional)

| Variable | Description | Example |
|----------|-------------|---------|
| `NVD_API_KEY` | NVD API key for security scans | `your-nvd-api-key` |

### Development Tools

| Variable | Description | Default |
|----------|-------------|---------|
| `ANALYZE` | Enable bundle analysis | `false` |

## Environment-Specific Configurations

### Local Development (.env.local)

- **API URLs**: Use `localhost` for local development
- **Logging**: Debug level with console output enabled
- **Error Handling**: Relaxed thresholds for easier debugging
- **Feature Flags**: Enabled for testing new features
- **Graceful Shutdown**: Disabled for easier debugging

### QA Environment (.env.qa)

- **API URLs**: Use QA-specific domains (`api-qa.augmentgroup.ai`)
- **Logging**: Info level with file-based logging
- **Error Handling**: Moderate thresholds for testing
- **Feature Flags**: Enabled for testing
- **NODE_ENV**: Set to `production` for production-like behavior

### Production Environment (.env.production)

- **API URLs**: Use production domains (`api.augmentgroup.ai`)
- **Logging**: Error level with strict file retention
- **Error Handling**: Strict thresholds for stability
- **Feature Flags**: Disabled unless specifically needed
- **Security**: All secrets must be properly secured

## Security Best Practices

1. **Never commit sensitive values** to version control
2. **Use strong, unique secrets** for each environment
3. **Rotate secrets regularly** in production
4. **Use environment-specific secrets** (don't reuse across environments)
5. **Limit access** to production environment files
6. **Use secure secret management** tools in production

## Next.js Environment Loading

Next.js automatically loads environment files in this order:

1. `.env.local` (always loaded, ignored by git)
2. `.env.development` (loaded when NODE_ENV=development)
3. `.env.production` (loaded when NODE_ENV=production)
4. `.env` (default, always loaded)

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

## Troubleshooting

### Common Issues

1. **Environment variables not loading:**
   - Check file naming (must start with `.env`)
   - Restart the development server
   - Verify variable names match exactly

2. **Browser variables not working:**
   - Ensure variables are prefixed with `NEXT_PUBLIC_`
   - Check for typos in variable names

3. **Production deployment issues:**
   - Verify all required variables are set
   - Check that secrets are properly configured
   - Ensure NODE_ENV is set to `production`

### Validation

You can validate your environment setup by running:

```bash
# Check if all required variables are set
npm run env:validate

# Test the application with current environment
npm run dev
```

## Support

For questions about environment setup, please refer to:
- [Next.js Environment Variables Documentation](https://nextjs.org/docs/basic-features/environment-variables)
- [Project Documentation](./docs/)
- [Development Workflow Guide](./docs/DEVELOPMENT_WORKFLOW.md)
