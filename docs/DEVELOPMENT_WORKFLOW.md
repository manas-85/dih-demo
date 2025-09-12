# Development Workflow

**Version**: 1.0  
**Last Updated**: September 2025  
**Status**: Active

## Purpose

This document outlines the development workflow, processes, and best practices for the Augment UI (Next.js frontend) development team.

---

## Table of Contents

1. [Development Environment Setup](#development-environment-setup)
2. [Git Workflow](#git-workflow)
3. [Feature Development Process](#feature-development-process)
4. [Code Quality Standards](#code-quality-standards)
5. [Testing Strategy](#testing-strategy)
6. [Build & Deployment](#build--deployment)
7. [CI/CD Pipeline](#cicd-pipeline)
8. [Release Management](#release-management)
9. [Performance & Monitoring](#performance--monitoring)
10. [Troubleshooting](#troubleshooting)

---

## Development Environment Setup

### Prerequisites
- **Node.js 18+** (LTS recommended)
- **npm** or **yarn** package manager
- **Git** with configured SSH keys
- **VS Code** with recommended extensions
- **Chrome DevTools** for debugging

### Local Development Stack
```bash
# Clone repository
git clone git@github.com:FieldForcegit/Augment-UI.git
cd Augment-UI

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Run the development server
npm run dev
```

### Development URLs
- **Frontend**: `http://localhost:3000`
- **Backend API**: `https://localhost:7064`
- **Storybook** (if configured): `http://localhost:6006`

### IDE Configuration

#### VS Code Configuration
```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "emmet.includeLanguages": {
    "typescript": "html",
    "typescriptreact": "html"
  }
}
```

#### EditorConfig
```ini
# .editorconfig
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

#### Recommended Extensions
- **ES7+ React/Redux/React-Native snippets** - Code snippets
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Auto Rename Tag** - HTML/JSX tag renaming
- **GitLens** - Enhanced Git capabilities
- **Thunder Client** - API testing
- **Tailwind CSS IntelliSense** - Tailwind autocomplete

---

## Git Workflow

### Branching Strategy - GitFlow
```
main
├── develop
│   ├── feature/TICKET-123-login-form-improvements
│   ├── feature/TICKET-124-dashboard-layout
│   └── feature/TICKET-125-user-profile-page
├── release/v1.2.0
└── hotfix/fix-login-redirect
```

### Branch Types
| Branch Type | Naming Convention | Purpose |
|-------------|-------------------|---------|
| **main** | `main` | Production-ready code |
| **develop** | `develop` | Integration branch |
| **feature** | `feature/TICKET-XXX-short-description` | New features |
| **release** | `release/vX.Y.Z` | Release preparation |
| **hotfix** | `hotfix/fix-description` | Critical production fixes |

### Commit Message Standards
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

#### Commit Types
- **feat**: New feature (components, pages, forms)
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code formatting, CSS changes, no logic changes
- **refactor**: Code restructuring, no functionality change
- **test**: Adding or updating tests
- **chore**: Maintenance tasks, dependencies, build config

#### Examples
```bash
feat(auth): add multi-step login form with organization selection

- Add LoginForm component with email validation
- Implement client list API integration
- Add organization selection dropdown
- Include tenant ID in authentication flow

Closes TICKET-123
```

```bash
fix(dashboard): resolve responsive layout issues on mobile

- Fix sidebar collapse behavior on mobile
- Update card grid layout for small screens
- Add proper breakpoints for tablet view

Fixes TICKET-456
```

### Pull Request Process

#### 1. Create Feature Branch
```bash
# From develop branch
git checkout develop
git pull origin develop
git checkout -b feature/TICKET-123-login-form-improvements
```

#### 2. Development & Commits
```bash
# Make changes
git add .
git commit -m "feat(auth): add login form with organization selection"

# Push regularly
git push origin feature/TICKET-123-login-form-improvements
```

#### 3. Create Pull Request
- **Target**: `develop` branch
- **Title**: `[TICKET-123] Add multi-step login form`
- **Description**: Use PR template
- **Reviewers**: Assign team members
- **Labels**: Add appropriate labels

#### 4. PR Template
```markdown
## Summary
Brief description of changes and their purpose.

## Changes Made
- [ ] Added new React components with proper TypeScript types
- [ ] Implemented form validation and state management
- [ ] Added API integration with error handling
- [ ] Updated routing and navigation
- [ ] Added responsive styling with Material-UI

## Testing
- [ ] Unit tests added/updated (>80% coverage)
- [ ] Component tests with React Testing Library
- [ ] Manual testing performed across devices
- [ ] Accessibility testing completed

## UI/UX Impact
- [ ] Responsive design verified
- [ ] Accessibility standards met (WCAG 2.1)
- [ ] Cross-browser compatibility tested
- [ ] Performance impact assessed

## Related Tickets
Closes TICKET-123

## Screenshots/Demo
[Add relevant screenshots or demo links]
```

---

## Feature Development Process

### 1. Planning Phase
1. **Ticket Analysis**: Understand requirements and acceptance criteria
2. **Technical Design**: Create design document for complex features
3. **UI/UX Design**: Plan component structure and user flows
4. **API Integration**: Define required API endpoints and data flow

### 2. Implementation Phase

#### Frontend Feature Structure
```
src/
├── app/
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   └── dashboard/
│       ├── page.tsx
│       └── layout.tsx
├── components/
│   ├── forms/
│   │   ├── LoginForm.tsx
│   │   ├── UserForm.tsx
│   │   └── __tests__/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Modal.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── Footer.tsx
├── lib/
│   ├── api/
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   └── client.ts
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   └── use-api.ts
│   ├── stores/
│   │   ├── auth-store.ts
│   │   └── app-store.ts
│   └── utils/
│       ├── validation.ts
│       └── formatters.ts
```

#### Step-by-Step Implementation
1. **Component Layer**: Create reusable UI components
2. **Page Layer**: Implement Next.js pages and layouts
3. **State Management**: Set up Zustand stores and context
4. **API Integration**: Create service functions and hooks
5. **Styling**: Apply Material-UI theme and responsive design
6. **Testing**: Write component and integration tests
7. **Documentation**: Update component documentation

### 3. Code Quality Checklist
- [ ] Follows React best practices and patterns
- [ ] TypeScript types properly defined
- [ ] Components follow single responsibility principle
- [ ] Proper error handling and loading states
- [ ] Accessibility standards met (WCAG 2.1)
- [ ] Performance optimizations (memoization, lazy loading)
- [ ] Responsive design implemented
- [ ] Form validation and user feedback
- [ ] Proper state management (avoid prop drilling)
- [ ] API error handling and retry logic

---

## Code Quality Standards

### Static Code Analysis
```bash
# Run linting
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Type checking
npm run type-check

# Format code
npm run format

# Security audit
npm audit

# Update dependencies
npm update
```

### Code Metrics Targets
| Metric | Target | Maximum |
|--------|--------|---------|
| **Component Complexity** | < 10 props | < 15 props |
| **Lines of Code per Component** | < 200 | < 300 |
| **Lines of Code per Hook** | < 50 | < 100 |
| **Test Coverage** | > 80% | N/A |
| **Bundle Size Impact** | < 50KB | < 100KB |

### Code Quality Tools
```typescript
// ESLint configuration
module.exports = {
  extends: [
    'next/core-web-vitals',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    'prefer-const': 'error'
  }
};

// Component complexity example
const ComplexComponent = ({ 
  prop1, prop2, prop3, prop4, prop5,
  prop6, prop7, prop8, prop9, prop10 // Too many props!
}) => {
  // Consider breaking this into smaller components
  // or using a configuration object
};
```

---

## Testing Strategy

### Test Pyramid
```
                /\
               /  \
              /    \  Unit Tests (70%)
             /______\  Components & Hooks
            /        \
           /          \ Integration Tests (20%)
          /____________\  API & User Flows
         /              \
        /                \ E2E Tests (10%)
       /__________________\  Full User Journey
```

### Component Tests
```typescript
// Component unit tests
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginForm } from '../LoginForm';

describe('LoginForm', () => {
  it('should render login form elements', () => {
    render(<LoginForm />);
    
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('should show validation errors for empty fields', async () => {
    render(<LoginForm />);
    
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });
  });
});

// Hook tests
import { renderHook, act } from '@testing-library/react';
import { useAuth } from '../use-auth';

describe('useAuth', () => {
  it('should manage authentication state', () => {
    const { result } = renderHook(() => useAuth());
    
    expect(result.current.isAuthenticated).toBe(false);
    
    act(() => {
      result.current.login({ email: 'test@example.com', password: 'password' });
    });
    
    expect(result.current.isLoggingIn).toBe(true);
  });
});
```

### Integration Tests
```typescript
// API integration tests
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from '../LoginPage';

const server = setupServer(
  rest.post('/api/v1/auth/login', (req, res, ctx) => {
    return res(
      ctx.json({
        user: { id: '1', email: 'test@example.com', name: 'Test User' },
        accessToken: 'token',
        refreshToken: 'refresh',
        expiresAt: '2025-01-01T00:00:00Z',
      })
    );
  })
);

describe('LoginPage Integration', () => {
  it('should handle complete login flow', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    });

    render(
      <QueryClientProvider client={queryClient}>
        <LoginPage />
      </QueryClientProvider>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'password123' }
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByText(/welcome/i)).toBeInTheDocument();
    });
  });
});
```

### E2E Tests with Playwright
```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should complete full login process', async ({ page }) => {
    await page.goto('/auth/login');
    
    // Fill login form
    await page.fill('[data-testid="email-input"]', 'admin@augmentgroup.ai');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    
    // Verify redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  });

  test('should handle organization selection', async ({ page }) => {
    await page.goto('/auth/login');
    await page.fill('[data-testid="email-input"]', 'multi-org@example.com');
    await page.click('[data-testid="continue-button"]');
    
    // Organization dropdown should appear
    await expect(page.locator('[data-testid="org-select"]')).toBeVisible();
    await page.selectOption('[data-testid="org-select"]', 'acme-corp');
    
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    
    await expect(page).toHaveURL('/dashboard');
  });
});
```

### Test Data Management
```typescript
// test/factories/user.factory.ts
import { Factory } from 'fishery';

interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string;
}

export const userFactory = Factory.define<User>(({ sequence }) => ({
  id: `user-${sequence}`,
  email: `user${sequence}@example.com`,
  name: `Test User ${sequence}`,
  tenantId: 'test-tenant',
}));

// test/setup.ts
import { setupServer } from 'msw/node';
import { handlers } from './mocks/handlers';

export const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

---

## Build & Deployment

### Build Process
```bash
# Development build
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Analyze bundle size
npm run analyze

# Type checking
npm run type-check

# Linting and formatting
npm run lint
npm run format
```

### Environment Configuration
```bash
# .env.local (development)
NEXT_PUBLIC_API_URL=https://localhost:7064
NEXT_PUBLIC_APP_ENV=development

# .env.production (production)
NEXT_PUBLIC_API_URL=https://api.augmentgroup.ai
NEXT_PUBLIC_APP_ENV=production
```

### Next.js Configuration
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable standalone output for Docker deployment
  output: process.env.NODE_ENV === 'production' ? 'standalone' : undefined,
  
  // Image optimization
  images: {
    domains: ['api.augmentgroup.ai'],
    formats: ['image/avif', 'image/webp'],
  },
  
  // Bundle analyzer
  webpack: (config, { isServer }) => {
    if (process.env.ANALYZE === 'true') {
      const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
      config.plugins.push(
        new BundleAnalyzerPlugin({
          analyzerMode: 'server',
          analyzerPort: isServer ? 8888 : 8889,
          openAnalyzer: true,
        })
      );
    }
    return config;
  },
  
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline';",
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

---

## CI/CD Pipeline

### GitHub Actions Workflow
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

env:
  NODE_VERSION: '18'

jobs:
  test:
    name: Test
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Type checking
      run: npm run type-check
    
    - name: Linting
      run: npm run lint
    
    - name: Run unit tests
      run: npm run test:coverage
    
    - name: Run component tests
      run: npm run test:components
    
    - name: Code coverage
      uses: codecov/codecov-action@v3
      with:
        files: './coverage/lcov.info'
        fail_ci_if_error: true

  e2e:
    name: E2E Tests
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Install Playwright browsers
      run: npx playwright install --with-deps
    
    - name: Build application
      run: npm run build
    
    - name: Run E2E tests
      run: npm run test:e2e
      env:
        NEXT_PUBLIC_API_URL: http://localhost:3000
    
    - name: Upload test results
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: playwright-report
        path: playwright-report/

  security:
    name: Security Scan
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run security audit
      run: npm audit
    
    - name: Check for vulnerable dependencies
      run: npm audit --audit-level high

  build:
    name: Build and Push
    runs-on: ubuntu-latest
    needs: [test, e2e, security]
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop'
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build application
      run: npm run build
      env:
        NEXT_PUBLIC_API_URL: ${{ secrets.API_URL }}
    
    - name: Build Docker image
      run: |
        docker build -t augment-ui:${{ github.sha }} .
        docker tag augment-ui:${{ github.sha }} augment-ui:latest
```

### Deployment Pipeline
```yaml
  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop'
    
    steps:
    - name: Deploy to staging
      run: |
        # Deploy to staging environment
        kubectl set image deployment/augment-ui augment-ui=augment-ui:${{ github.sha }} -n staging
        kubectl rollout status deployment/augment-ui -n staging
    
    - name: Run smoke tests
      run: |
        # Wait for deployment
        sleep 30
        # Run basic health checks
        curl -f https://staging.augmentgroup.ai/api/health

  deploy-production:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Deploy to production
      run: |
        # Deploy to production environment
        kubectl set image deployment/augment-ui augment-ui=augment-ui:${{ github.sha }} -n production
        kubectl rollout status deployment/augment-ui -n production
    
    - name: Run production smoke tests
      run: |
        # Wait for deployment
        sleep 30
        # Run production health checks
        curl -f https://app.augmentgroup.ai/api/health
        
    - name: Notify deployment
      uses: 8398a7/action-slack@v3
      with:
        status: success
        text: 'Production deployment completed successfully'
      env:
        SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Release Management

### Release Process
1. **Feature Freeze**: Stop merging new features to develop
2. **Create Release Branch**: `release/v1.2.0`
3. **Testing**: Comprehensive testing on staging environment
4. **Bug Fixes**: Fix any issues found during testing
5. **Documentation**: Update API documentation and release notes
6. **Tag Release**: Create Git tag with version number
7. **Deploy Production**: Deploy to production environment
8. **Post-Release**: Merge release branch to main and develop

### Semantic Versioning
```
v1.2.3
│ │ │
│ │ └─ Patch: Bug fixes, security patches
│ └─── Minor: New features, backward compatible
└───── Major: Breaking changes
```

### Release Notes Template
```markdown
# Release v1.2.0 - Frontend UI Enhancements

## 🚀 New Features
- **Multi-step Login Form**: Enhanced login with organization selection and improved UX
- **Responsive Dashboard**: New dashboard layout optimized for all device sizes
- **Dark Mode Support**: Added system-wide dark mode with user preference persistence

## 🐛 Bug Fixes
- Fixed form validation issues in Safari browser
- Resolved mobile navigation menu collapse behavior
- Fixed timezone display inconsistencies across components

## 🔧 Improvements
- Improved form validation with better error messaging
- Enhanced loading states and skeleton screens
- Better accessibility support with ARIA labels

## 📈 Performance
- 30% reduction in bundle size through code splitting
- Improved page load times with Next.js optimization
- Better caching strategy for API responses

## 🔒 Security
- Updated Content Security Policy headers
- Enhanced XSS protection for user input
- Improved authentication token handling

## ⚠️ Breaking Changes
None

## 📋 Migration Notes
- Clear browser cache for updated styling
- Update bookmarks if any URLs have changed
- Review custom CSS overrides for theme compatibility

## 🔗 Links
- [Component Documentation](https://docs.augmentgroup.ai/ui/v1.2.0)
- [Migration Guide](https://docs.augmentgroup.ai/migration/ui-v1.2.0)
```

---

## Performance & Monitoring

### Web Vitals Monitoring
```typescript
// lib/monitoring/web-vitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric: any) {
  // Send to your analytics service
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', metric.name, {
      event_category: 'Web Vitals',
      value: Math.round(metric.value),
      event_label: metric.id,
    });
  }
}

export function reportWebVitals() {
  getCLS(sendToAnalytics);
  getFID(sendToAnalytics);
  getFCP(sendToAnalytics);
  getLCP(sendToAnalytics);
  getTTFB(sendToAnalytics);
}

// app/layout.tsx - Use in your root layout
import { reportWebVitals } from '@/lib/monitoring/web-vitals';

export default function RootLayout() {
  useEffect(() => {
    reportWebVitals();
  }, []);
  
  return (
    // Your layout JSX
  );
}
```

### Error Boundary & Logging
```typescript
// components/error-boundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to monitoring service
    console.error('Error boundary caught an error:', error, errorInfo);
    
    // Send to error tracking service (e.g., Sentry)
    if (typeof window !== 'undefined') {
      // Sentry.captureException(error, { contexts: { react: errorInfo } });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-fallback">
          <h2>Something went wrong.</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

### Performance Monitoring
```typescript
// lib/monitoring/performance.ts
export function measurePerformance(name: string, fn: () => Promise<void>) {
  return async () => {
    const start = performance.now();
    try {
      await fn();
    } finally {
      const duration = performance.now() - start;
      console.log(`${name} took ${duration.toFixed(2)}ms`);
      
      // Send to analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'timing_complete', {
          name: name,
          value: Math.round(duration),
        });
      }
    }
  };
}

// Usage in components
const handleSubmit = measurePerformance('form_submission', async () => {
  await submitForm(data);
});

// Bundle size monitoring
export function logBundleSize() {
  if (typeof window !== 'undefined' && 'performance' in window) {
    window.addEventListener('load', () => {
      const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      if (entries.length > 0) {
        const navigationEntry = entries[0];
        console.log('Page load time:', navigationEntry.loadEventEnd - navigationEntry.fetchStart);
      }
    });
  }
}
```

---

## Troubleshooting

### Common Issues & Solutions

#### 1. Build and Development Issues
```bash
# Clear Next.js cache
rm -rf .next
npm run build

# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Fix TypeScript errors
npm run type-check

# Fix linting issues
npm run lint:fix
```

#### 2. Runtime Errors
```bash
# Check browser console for JavaScript errors
# Open Browser DevTools → Console tab

# Check network tab for failed API calls
# Open Browser DevTools → Network tab

# Verify environment variables
echo $NEXT_PUBLIC_API_URL

# Check server logs
npm run dev (check terminal output)
```

#### 3. Performance Issues
```bash
# Analyze bundle size
npm run analyze

# Check for memory leaks
# Open Browser DevTools → Memory tab → Take heap snapshot

# Profile component renders
# Install React DevTools browser extension

# Check for unnecessary re-renders
# Add console.log or use React DevTools Profiler
```

#### 4. API Integration Issues
```bash
# Test API endpoints directly
curl -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     https://localhost:7064/api/v1/auth/get-client-list?email=test@example.com

# Check CORS settings
# Verify API URL in environment variables

# Check Content Security Policy
# Open Browser DevTools → Console for CSP errors
```

### Debugging Tools
- **React DevTools**: Browser extension for React debugging
- **Next.js DevTools**: Built-in development tools
- **Chrome DevTools**: Network, Performance, Memory profiling
- **VS Code Debugger**: For server-side debugging
- **Lighthouse**: Performance and accessibility auditing
- **Bundle Analyzer**: Webpack bundle analysis

### Emergency Response
1. **Production Issues**: Check error monitoring dashboard (Sentry/Bugsnag)
2. **Performance Issues**: Review Core Web Vitals and user feedback
3. **Security Issues**: Check CSP violations and authentication errors
4. **Deployment Issues**: Verify build logs and rollback if necessary

---

## References

- [Frontend Standards](./FRONTEND_STANDARDS.md)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Material-UI Documentation](https://mui.com)
- [Testing Library Documentation](https://testing-library.com)
- [Playwright Documentation](https://playwright.dev)
- [Web Vitals](https://web.dev/vitals/)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)