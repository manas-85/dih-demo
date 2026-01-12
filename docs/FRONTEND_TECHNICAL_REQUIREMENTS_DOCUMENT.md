# Technical Requirements Document

## Event-Driven Frontend Foundation - Next.js Client Application

**Project**: Augment Frontend - Enterprise Web Application  
**Version**: 1.0

---

## 1. Executive Summary

This document outlines the technical requirements for implementing the frontend application that will serve as the user interface layer for Augment's
event-driven architecture. The system will be a modern, performant Next.js application with real-time capabilities, multi-tenant support, and enterprise-grade
security.

### 1.1 Key Objectives

- **Performance**: First Contentful Paint: <1.5s, Time to Interactive: <3s
- **Bundle Size**: Initial JS: <200KB, Total: <500KB
- **Real-time**: WebSocket latency: <100ms for updates
- **Scalability**: Support 10,000+ concurrent users
- **Accessibility**: WCAG 2.1 AA compliance

### 1.2 Initial Scope

Implementation of foundational user interface with the following core features:

- User authentication and authorization UI
- User management dashboard
- Real-time notifications system
- Responsive design for mobile/tablet/desktop

---

## 2. Architecture Overview

### 2.1 Architectural Patterns

- **Clean Architecture**: Strict layer separation with dependency inversion
- **Micro-Frontend Architecture**: Module federation for scalability
- **Component-Driven Development**: Atomic design principles
- **State Management**: Hybrid approach with server and client state separation
- **Real-time Communication**: WebSocket/SSE for live updates

#### 2.1.1 Clean Architecture Layer Separation

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                   │
│  ┌─────────────────────────────────────────────────┐    │
│  │           UI Components & Pages            │    │
│  │  - React Components (Atomic Design)        │    │
│  │  - Next.js Pages/App Router               │    │
│  │  - Form Validation & UI State             │    │
│  │  - Component Composition                  │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
           ↑ Dependency Inversion ↑
┌─────────────────────────────────────────────────────────┐
│                   Application Layer                     │
│  ┌─────────────────────────────────────────────────┐    │
│  │           Business Logic & Use Cases       │    │
│  │  - Custom Hooks (useAuth, useUsers, etc.) │    │
│  │  - Service Layer Abstractions             │    │
│  │  - Application State Management           │    │
│  │  - Business Rules & Validation            │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
           ↑ Dependency Inversion ↑
┌─────────────────────────────────────────────────────────┐
│                  Infrastructure Layer                   │
│  ┌─────────────────────────────────────────────────┐    │
│  │     External Services & Data Access        │    │
│  │  - HTTP Client (Axios/Fetch)              │    │
│  │  - API Service Implementations            │    │
│  │  - Local Storage / Session Storage        │    │
│  │  - WebSocket Connections                  │    │
│  │  - Third-party Service Integrations       │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

#### 2.1.2 Dependency Inversion Implementation

```typescript
// Application Layer - Abstract Interface
export interface IUserService {
  getUsers(): Promise<User[]>;
  createUser(user: CreateUserDto): Promise<User>;
  updateUser(id: string, user: UpdateUserDto): Promise<User>;
  deleteUser(id: string): Promise<void>;
}

// Infrastructure Layer - Concrete Implementation
export class ApiUserService implements IUserService {
  constructor(private httpClient: IHttpClient) {}

  async getUsers(): Promise<User[]> {
    const response = await this.httpClient.get<User[]>('/users');
    return response.data;
  }

  async createUser(user: CreateUserDto): Promise<User> {
    const response = await this.httpClient.post<User>('/users', user);
    return response.data;
  }

  async updateUser(id: string, user: UpdateUserDto): Promise<User> {
    const response = await this.httpClient.put<User>(`/users/${id}`, user);
    return response.data;
  }

  async deleteUser(id: string): Promise<void> {
    await this.httpClient.delete(`/users/${id}`);
  }
}

// Application Layer - Custom Hook
export const useUsers = (filters?: UserFilters) => {
  const userService = useService<IUserService>('IUserService');

  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => userService.getUsers(),
    select: (data) => applyUserBusinessRules(data),
  });
};

// Presentation Layer - Component Usage with MUI
import { Box, CircularProgress, Alert, Grid } from '@mui/material';

export const UserList: React.FC = () => {
  const { data: users, isLoading, error } = useUsers();

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error.message || 'Failed to load users'}
      </Alert>
    );
  }

  return (
    <Grid container spacing={2}>
      {users?.map(user => (
        <Grid item xs={12} sm={6} md={4} key={user.id}>
          <UserCard user={user} />
        </Grid>
      ))}
    </Grid>
  );
};
```

### 2.2 Technology Stack

- **Framework**: Next.js 16.0.7 with App Router
- **Runtime**: Node.js 20.x LTS
- **UI Library**: React 19.2.3
- **Language**: TypeScript 5.9.3
- **Styling**: Material-UI (MUI) v5.15.0 with styled-components v6.1.11 and emotion
- **State Management**: TanStack Query v5.89.0 + Zustand v5.0.9
- **Component Library**: Material-UI (MUI) v5.15.0 with MUI X Premium (Data Grid, Date Pickers, Charts)
- **Real-time Communication**: SignalR (@microsoft/signalr v9.0.6) for WebSocket connections
- **Testing**: Jest + React Testing Library + Playwright v1.40.0
- **Package Manager**: npm (with pnpm support)
- **Cookie Management**: js-cookie v3.0.5 with secure defaults and consent management
- **Security Scanning**: OWASP Dependency Check, Audit.JS (audit-ci v6.6.1)
- **Analytics**: PostHog v1.96.1 for user behavior tracking
- **Feature Flags**: PostHog feature flags
- **Error Handling**: Error boundaries, axios error handlers, and Next.js error.tsx
- **Additional Libraries**:
  - DevExtreme v23.1.3 (data grids, charts, Gantt)
  - Firebase v9.23.0
  - Auth0 (@auth0/auth0-spa-js v2.0.8)
  - AWS Amplify v5.3.3
  - React Hook Form v7.62.0 with Zod v4.1.8 validation
  - i18next v23.2.7 for internationalization

---

## 3. Functional Requirements

### 3.1 User Interface Components

| Component       | Type      | Description                            | Priority |
| --------------- | --------- | -------------------------------------- | -------- |
| Authentication  | Pages     | Login, Register, Password Reset        | P0       |
| User Management | Module    | CRUD operations for users              | P0       |
| Navigation      | Layout    | Sidebar, Header, Breadcrumbs           | P0       |
| Notifications   | Component | Real-time toast and bell notifications | P1       |

### 3.2 Core Features

#### 3.2.1 Authentication & Authorization

- **JWT Token Management**: Secure storage and auto-refresh
- **Role-Based UI**: Dynamic component rendering based on permissions
- **Session Management**: 15-minute activity timeout
- **Multi-Factor Authentication**: TOTP support
- **Authentication Rate Limiting**:
  - Login attempts: 5 attempts per 15-minute window per IP
  - Password reset: 3 attempts per hour per email
  - Account lockout: 30 minutes after 5 failed attempts
  - Progressive delays: 1s, 2s, 4s, 8s, 16s between failed attempts
- **Credential Security**:
  - Password strength validation (min 8 chars, uppercase, lowercase, digit, symbol)
  - Account enumeration protection via consistent response timing
  - Secure password reset flow with time-limited tokens

#### 3.2.2 Real-Time Features

- **Live Notifications**: WebSocket-based push notifications
- **Presence Indicators**: Show active users in real-time
- **Auto-Save**: Debounced draft saving

---

## 4. Non-Functional Requirements

### 4.1 Performance Requirements

| Metric                         | Target  | Measurement Tool |
| ------------------------------ | ------- | ---------------- |
| First Contentful Paint (FCP)   | < 1.5s  | Lighthouse       |
| Largest Contentful Paint (LCP) | < 2.5s  | Web Vitals       |
| Time to Interactive (TTI)      | < 3.0s  | Lighthouse       |
| Cumulative Layout Shift (CLS)  | < 0.1   | Web Vitals       |
| First Input Delay (FID)        | < 100ms | Web Vitals       |
| Bundle Size (Initial JS)       | < 200KB | Webpack Analyzer |
| Bundle Size (Total)            | < 500KB | Webpack Analyzer |
| Memory Usage                   | < 100MB | Chrome DevTools  |
| API Response Handling          | < 200ms | Custom Metrics   |

### 4.2 Scalability Requirements

- **Concurrent Users**: 10,000+ simultaneous sessions
- **Code Splitting**: Route-based and component-level
- **Lazy Loading**: Dynamic imports for heavy components
- **CDN Distribution**: Static assets served globally
- **Image Optimization**: Next.js Image with AVIF/WebP

### 4.3 Availability Requirements

- **Browser Support**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Device Support**: Responsive design for 320px-4K screens
- **Offline Capability**: Service worker with cache-first strategy
- **Error Recovery**: Automatic retry with exponential backoff
- **Graceful Degradation**: Progressive enhancement approach

### 4.4 Security Requirements

- **Content Security Policy**: Strict CSP headers
- **XSS Protection**: Input sanitization and output encoding
- **CSRF Protection**: Token-based verification
- **Secure Storage**: HttpOnly cookies for sensitive data
- **HTTPS Only**: Enforced SSL/TLS communication
- **Dependency Security**: OWASP Dependency Check integration
  - Automated vulnerability scanning with CVSS-based thresholds
  - Development: CVSS 8.0+ (quick scans), CI/CD: CVSS 7.0+, Production: CVSS 5.0+
  - Pre-commit hooks for security validation
  - Comprehensive reporting (HTML, JSON, XML formats)
  - False positive management via suppression files
- **API Rate Limiting**:
  - General API calls: 100 requests per minute per user
  - Search endpoints: 30 requests per minute per user
  - File uploads: 10 requests per minute per user
  - Admin operations: 20 requests per minute per admin
  - Public endpoints: 1000 requests per hour per IP
  - Rate limit headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
- **Request Validation**:
  - Input size limits: 1MB for JSON payloads, 10MB for file uploads
  - Request timeout: 30 seconds for API calls, 2 minutes for file operations
  - Malformed request rejection with detailed error responses
- **HTTP Client Security**:
  - Timeout-based DoS protection: Configurable request timeouts prevent resource exhaustion
  - AbortController integration: Proper request cancellation prevents hanging connections
  - Retry logic limits: Maximum retry attempts prevent infinite retry loops
  - Error handling: Custom error classes provide clear timeout and network error information
  - Request correlation: Unique correlation IDs for request tracking and security monitoring

---

## 5. Technical Implementation Requirements

### 5.1 Frontend Architecture

#### 5.1.1 Folder Structure

```
augment-ui/
├── .env.local                    # Environment variables
├── .eslintrc.json               # ESLint configuration
├── .gitignore                   # Git ignore rules
├── .github/                     # GitHub workflows and templates
│   └── workflows/               # CI/CD workflow definitions
├── .husky/                      # Git hooks (pre-commit, pre-push)
│   ├── pre-commit               # Pre-commit hook script
│   └── pre-push                 # Pre-push hook script
├── .prettierignore              # Prettier ignore rules
├── .prettierrc.json             # Prettier configuration
├── dependency-check.properties  # OWASP dependency check config
├── dependency-check-suppressions.xml # Security scan suppressions
├── middleware.ts                # Next.js middleware (auth, etc.)
├── next.config.js               # Next.js configuration
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── scripts/                     # Build and deployment scripts
│   └── security-setup.ps1       # Security tools setup script
├── src/                          # Source code directory
│   ├── app/                      # Next.js 16 App Router
│   │   ├── globals.css           # Global styles
│   │   ├── layout.tsx            # Root layout
│   │   ├── loading.tsx           # Global loading UI
│   │   ├── error.tsx             # Global error UI
│   │   ├── not-found.tsx         # 404 page
│   │   ├── not-authorized.tsx    # 401 unauthorized page
│   │   ├── page.tsx              # Home page
│   │   ├── MuiXLicense.tsx       # MUI X license configuration
│   │   │
│   │   ├── auth/                 # Authentication pages
│   │   │   ├── layout.tsx        # Auth layout
│   │   │   ├── login/            # Login pages
│   │   │   ├── register/         # Registration
│   │   │   ├── forgot-password/  # Password recovery
│   │   │   ├── reset-password/   # Password reset
│   │   │   ├── verify/           # Email/OTP verification
│   │   │   ├── create-password/  # Initial password creation
│   │   │   └── profile-setup/    # Profile setup
│   │   │
│   │   ├── dashboard/            # Dashboard pages
│   │   │   ├── layout.tsx        # Dashboard layout
│   │   │   ├── page.tsx          # Dashboard home
│   │   │   ├── account/          # Account management
│   │   │   ├── assets/           # Asset management
│   │   │   ├── locations/        # Location management
│   │   │   ├── tickets/          # Ticket management
│   │   │   ├── projects/         # Project management
│   │   │   ├── templates/        # Template management
│   │   │   ├── preferences/      # User preferences
│   │   │   ├── audit-log/        # Audit logging
│   │   │   ├── augment-ai/       # AI features
│   │   │   └── user-group/       # User group management
│   │   │
│   │   ├── tickets/              # Ticket module (standalone)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── create-ticket/
│   │   │   ├── ticket-details/
│   │   │   ├── ticket-listings/
│   │   │   └── charts/
│   │   │
│   │   ├── errors/               # Error pages
│   │   │   ├── 401/              # Unauthorized
│   │   │   ├── 404/              # Not found
│   │   │   └── 500/              # Server error
│   │   │
│   │   ├── forced-password-reset/ # Forced password reset
│   │   │
│   │   └── api/                  # API Route Handlers (Next.js App Router)
│   │       ├── auth/              # Authentication endpoints
│   │       ├── tickets/           # Ticket API endpoints
│   │       ├── assets/            # Asset API endpoints
│   │       ├── locations/         # Location API endpoints
│   │       ├── projects/          # Project API endpoints
│   │       ├── log-error/         # Error logging endpoint
│   │       └── [other endpoints]  # Additional API routes
│   │
│   ├── components/               # Reusable UI components (Presentation Layer)
│   │   ├── ui/                   # Base UI components
│   │   ├── forms/                # Form components
│   │   ├── guards/               # Route guards
│   │   ├── settings/             # Settings components
│   │   ├── error-boundary.tsx    # Error boundary component
│   │   ├── cookie-consent-banner.tsx # Cookie consent
│   │   └── [other components]     # Additional components
│   │
│   ├── custom-components/        # Custom business components
│   │   ├── custom-datagridpro/   # Custom data grid
│   │   ├── custom-dialog/        # Custom dialogs
│   │   ├── custom-drawer/        # Custom drawers
│   │   ├── custom-input-fields/  # Custom form fields
│   │   └── [other custom components]
│   │
│   ├── layouts/                  # Layout components
│   │   ├── root/                 # Root layout
│   │   ├── dashboard/            # Dashboard layouts
│   │   ├── auth/                 # Auth layouts
│   │   ├── locations/            # Location layouts
│   │   └── tickets/              # Ticket layouts
│   │
│   ├── lib/                      # Core utilities and configurations
│   │   ├── api/                  # API client and services
│   │   │   ├── client.ts         # Axios client with rate limiting
│   │   │   ├── enhanced-client.ts # Enhanced client
│   │   │   ├── rateLimitedClient.ts # Rate-limited client
│   │   │   ├── auth.ts          # Auth service
│   │   │   └── tickets.ts       # Ticket service
│   │   │
│   │   ├── config/               # Configuration files
│   │   │   ├── mui-license.tsx   # MUI license
│   │   │   └── password-expiry-allowed-paths.ts
│   │   │
│   │   ├── hooks/                # Custom React hooks (Application Layer)
│   │   │   ├── use-auth.ts       # Authentication hook
│   │   │   ├── use-analytics.ts  # Analytics hook
│   │   │   ├── use-debounce.ts   # Debounce hook
│   │   │   ├── use-local-storage.ts # Local storage hook
│   │   │   └── [other hooks]
│   │   │
│   │   ├── services/             # Service layer
│   │   │   ├── websocket-service.ts # SignalR WebSocket service
│   │   │   ├── unified-token-refresh-manager.ts # Token refresh
│   │   │   ├── request-queue-manager.ts # Request queue
│   │   │   └── [other services]
│   │   │
│   │   ├── stores/               # State management (Application Layer)
│   │   │   ├── auth-store.ts     # Auth state (Zustand)
│   │   │   ├── app-store.ts      # Global app state
│   │   │   ├── calendar-store.ts # Calendar state
│   │   │   └── [other stores]
│   │   │
│   │   ├── theme/                # Theme configuration
│   │   │   ├── augment-theme.ts  # Custom theme
│   │   │   ├── mui-theme.ts      # MUI theme configuration
│   │   │   ├── base/             # Base theme
│   │   │   ├── light/            # Light theme
│   │   │   └── dark/             # Dark theme
│   │   │
│   │   └── utils/                # Utility functions (Infrastructure Layer)
│   │       ├── httpClient.ts     # HTTP client with timeout support
│   │       ├── rateLimiter.ts    # Rate limiting (Token bucket)
│   │       ├── axios-error-handler.ts # Axios error handling
│   │       ├── validation.ts     # Validation schemas
│   │       └── [other utilities]
│   │
│   ├── providers/                # React context providers
│   │   ├── auth/                 # Auth providers
│   │   ├── query-provider.tsx    # React Query provider
│   │   ├── theme-provider.tsx    # Theme context
│   │   └── [other providers]
│   │
│   ├── sections/                 # Feature sections
│   │   ├── auth/                 # Auth sections
│   │   ├── dashboard/            # Dashboard sections
│   │   └── [other sections]
│   │
│   ├── guards/                   # Route guards
│   │   ├── auth-guard.tsx        # Authentication guard
│   │   ├── guest-guard.tsx       # Guest guard
│   │   └── issuer-guard.tsx     # Issuer guard
│   │
│   ├── locales/                  # Internationalization
│   │   ├── i18n.ts               # i18n configuration
│   │   ├── tokens.ts             # Translation tokens
│   │   └── translations/         # Translation files
│   │
│   ├── theme/                    # Theme files
│   │   ├── base/                 # Base theme
│   │   ├── light/                # Light theme
│   │   ├── dark/                 # Dark theme
│   │   └── colors.ts             # Color definitions
│   │
│   ├── types/                    # TypeScript type definitions
│   │   └── [type files]          # Various type definitions
│   │
│   ├── icons/                    # Icon components
│   │   ├── li-icons.tsx          # Custom icons
│   │   └── untitled-ui/          # Untitled UI icons
│   │
│   └── custom-hooks/             # Additional custom hooks
│       └── useLoadingDelay.ts    # Loading delay hook
│
├── public/                      # Static assets
│   ├── assets/
│   │   └── logos/
│   │       └── logo-fieldforce.svg
│   └── manifest.json
│
├── docs/                        # Documentation
│   ├── FRONTEND_TECHNICAL_REQUIREMENTS_DOCUMENT.md
│
├── docs/                        # Documentation
│   ├── FRONTEND_TECHNICAL_REQUIREMENTS_DOCUMENT.md
│   ├── FRONTEND_STANDARDS.md
│   ├── ARCHITECTURE_DECISION_RECORDS/
│   └── [other documentation]
│
├── tests/                       # Test files
│   ├── e2e/                     # End-to-end tests
│   │   ├── global-setup.ts      # E2E global setup
│   │   └── global-teardown.ts   # E2E global teardown
│   ├── factories/               # Test data factories
│   │   └── user.factory.ts      # User factory
│   ├── mocks/                   # Test mocks
│   │   ├── handlers.ts          # MSW handlers
│   │   └── server.ts            # MSW server setup
│   └── setup.ts                 # Test setup
│
├── types/                       # Global type definitions
│   └── jsx.d.ts                 # JSX type definitions
│
├── ui/                          # Shared UI package
│   ├── package.json
│   └── [UI components]
│
├── standalone-login.html        # Standalone login page
├── Dockerfile                   # Docker configuration
├── Dockerfile.production        # Production Dockerfile
├── docker-compose.yml           # Docker Compose configuration
├── proxy.ts                     # Development proxy configuration
└── README.md                    # Project documentation
```

#### 5.1.2 Component Architecture

```typescript
// Component Structure Pattern
interface ComponentProps {
  // Props definition with TypeScript
}

export const Component: React.FC<ComponentProps> = memo(({
  // Destructured props
}) => {
  // Hooks at the top
  // Event handlers
  // Render logic
  return (
    <ErrorBoundary>
      {/* JSX */}
    </ErrorBoundary>
  );
});

Component.displayName = 'Component';
```

#### 5.1.3 MUI Design System Implementation

```typescript
// lib/theme/mui-theme.ts
import { createTheme, ThemeOptions } from '@mui/material/styles';
import { Components } from '@mui/material/styles/components';

// Design tokens for MUI
const designTokens = {
  palette: {
    mode: 'light' as const,
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#dc004e',
      light: '#ff5983',
      dark: '#9a0036',
      contrastText: '#ffffff',
    },
    error: {
      main: '#f44336',
      light: '#e57373',
      dark: '#d32f2f',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#ff9800',
      light: '#ffb74d',
      dark: '#f57c00',
      contrastText: 'rgba(0, 0, 0, 0.87)',
    },
    info: {
      main: '#2196f3',
      light: '#64b5f6',
      dark: '#1976d2',
      contrastText: '#ffffff',
    },
    success: {
      main: '#4caf50',
      light: '#81c784',
      dark: '#388e3c',
      contrastText: 'rgba(0, 0, 0, 0.87)',
    },
    grey: {
      50: '#fafafa',
      100: '#f5f5f5',
      200: '#eeeeee',
      300: '#e0e0e0',
      400: '#bdbdbd',
      500: '#9e9e9e',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
    },
    background: {
      default: '#ffffff',
      paper: '#ffffff',
    },
    text: {
      primary: 'rgba(0, 0, 0, 0.87)',
      secondary: 'rgba(0, 0, 0, 0.6)',
      disabled: 'rgba(0, 0, 0, 0.38)',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      fontSize: '2.125rem',
      fontWeight: 300,
      lineHeight: 1.167,
      letterSpacing: '-0.01562em',
    },
    h2: {
      fontSize: '1.5rem',
      fontWeight: 400,
      lineHeight: 1.2,
      letterSpacing: '-0.00833em',
    },
    h3: {
      fontSize: '1.25rem',
      fontWeight: 400,
      lineHeight: 1.167,
      letterSpacing: '0em',
    },
    h4: {
      fontSize: '1.125rem',
      fontWeight: 400,
      lineHeight: 1.235,
      letterSpacing: '0.00735em',
    },
    h5: {
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: 1.334,
      letterSpacing: '0em',
    },
    h6: {
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.6,
      letterSpacing: '0.0075em',
    },
    body1: {
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: '0.00938em',
    },
    body2: {
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: 1.43,
      letterSpacing: '0.01071em',
    },
    button: {
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.75,
      letterSpacing: '0.02857em',
      textTransform: 'uppercase' as const,
    },
  },
  spacing: 8, // Base spacing unit (8px)
  shape: {
    borderRadius: 4,
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 960,
      lg: 1280,
      xl: 1920,
    },
  },
  shadows: [
    'none',
    '0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)',
    '0px 3px 1px -2px rgba(0,0,0,0.2),0px 2px 2px 0px rgba(0,0,0,0.14),0px 1px 5px 0px rgba(0,0,0,0.12)',
    // ... more shadow definitions
  ],
};

// Custom component overrides
const componentOverrides: Components = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        textTransform: 'none',
        fontWeight: 500,
        padding: '8px 22px',
        fontSize: '0.875rem',
      },
      containedPrimary: {
        boxShadow: '0 2px 4px rgba(25, 118, 210, 0.3)',
        '&:hover': {
          boxShadow: '0 4px 8px rgba(25, 118, 210, 0.4)',
        },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(0, 0, 0, 0.05)',
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: 8,
        },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        borderRadius: 8,
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        backgroundColor: '#ffffff',
        color: 'rgba(0, 0, 0, 0.87)',
      },
    },
  },
};

// Create theme
export const createAppTheme = (mode: 'light' | 'dark' = 'light') => {
  const themeOptions: ThemeOptions = {
    ...designTokens,
    palette: {
      ...designTokens.palette,
      mode,
      ...(mode === 'dark' && {
        background: {
          default: '#121212',
          paper: '#1e1e1e',
        },
        text: {
          primary: '#ffffff',
          secondary: 'rgba(255, 255, 255, 0.7)',
          disabled: 'rgba(255, 255, 255, 0.5)',
        },
      }),
    },
    components: componentOverrides,
  };

  return createTheme(themeOptions);
};

// Theme provider setup
export const lightTheme = createAppTheme('light');
export const darkTheme = createAppTheme('dark');
```

### 5.2 State Management Architecture

#### 5.2.1 Server State (TanStack Query)

```typescript
// Query configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      gcTime: 5 * 60 * 1000, // 5 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
      onError: error => {
        // Global error handling
      },
    },
  },
});

// Query hooks pattern
export const useUsers = (filters?: UserFilters) => {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => fetchUsers(filters),
    select: data => transformUserData(data),
  });
};
```

#### 5.2.2 Client State (Zustand)

```typescript
// Store pattern
interface AppStore {
  // State
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  tenant: TenantInfo | null;

  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
  setTenant: (tenant: TenantInfo) => void;
}

export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      set => ({
        // Initial state
        theme: 'light',
        sidebarCollapsed: false,
        tenant: null,

        // Actions
        setTheme: theme => set({ theme }),
        toggleSidebar: () =>
          set(state => ({
            sidebarCollapsed: !state.sidebarCollapsed,
          })),
        setTenant: tenant => set({ tenant }),
      }),
      {
        name: 'app-store',
        partialize: state => ({ theme: state.theme }),
      }
    )
  )
);
```

### 5.3 API Integration

#### 5.3.1 HTTP Client with Timeout Configuration

The application implements a comprehensive HTTP client utility with configurable timeout support, built on top of Axios with modern async/await patterns and
AbortController integration.

##### 5.3.1.1 HTTP Client Utility Features

- **Configurable Timeouts**: Default 30-second timeout with per-request overrides
- **Modern Async/Await**: Clean, promise-based API with TypeScript support
- **AbortController Integration**: Proper timeout handling with request cancellation
- **Retry Logic**: Optional retry on timeout with configurable attempts and delays
- **Error Handling**: Custom error classes for timeout and network scenarios
- **Industry Best Practices**: Follows modern HTTP client patterns

##### 5.3.1.2 HTTP Client Implementation

```typescript
// lib/utils/httpClient.ts
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Types for HTTP request options
export interface HttpRequestOptions extends Omit<AxiosRequestConfig, 'timeout'> {
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Whether to retry on timeout (default: false) */
  retryOnTimeout?: boolean;
  /** Number of retry attempts (default: 1) */
  retryAttempts?: number;
  /** Delay between retries in milliseconds (default: 1000) */
  retryDelay?: number;
}

// Custom error class for timeout scenarios
export class HttpTimeoutError extends Error {
  public readonly timeout: number;
  public readonly url: string;
  public readonly method: string;

  constructor(timeout: number, url: string, method: string) {
    super(`Request timeout: ${method.toUpperCase()} ${url} exceeded ${timeout}ms`);
    this.name = 'HttpTimeoutError';
    this.timeout = timeout;
    this.url = url;
    this.method = method;
  }
}

// Custom error class for network errors
export class HttpNetworkError extends Error {
  public readonly url: string;
  public readonly method: string;
  public readonly originalError: Error;

  constructor(url: string, method: string, originalError: Error) {
    super(`Network error: ${method.toUpperCase()} ${url} - ${originalError.message}`);
    this.name = 'HttpNetworkError';
    this.url = url;
    this.method = method;
    this.originalError = originalError;
  }
}

// Default configuration
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const DEFAULT_RETRY_ATTEMPTS = 1;
const DEFAULT_RETRY_DELAY = 1000; // 1 second

/**
 * HTTP Client with timeout support
 */
export const httpClient = {
  /**
   * GET request with timeout
   */
  async get<T = any>(url: string, options: HttpRequestOptions = {}): Promise<T> {
    const response = await makeRequest<T>({ method: 'GET', url }, options);
    return response.data;
  },

  /**
   * POST request with timeout
   */
  async post<T = any>(url: string, data?: any, options: HttpRequestOptions = {}): Promise<T> {
    const response = await makeRequest<T>({ method: 'POST', url, data }, options);
    return response.data;
  },

  /**
   * PUT request with timeout
   */
  async put<T = any>(url: string, data?: any, options: HttpRequestOptions = {}): Promise<T> {
    const response = await makeRequest<T>({ method: 'PUT', url, data }, options);
    return response.data;
  },

  /**
   * PATCH request with timeout
   */
  async patch<T = any>(url: string, data?: any, options: HttpRequestOptions = {}): Promise<T> {
    const response = await makeRequest<T>({ method: 'PATCH', url, data }, options);
    return response.data;
  },

  /**
   * DELETE request with timeout
   */
  async delete<T = any>(url: string, options: HttpRequestOptions = {}): Promise<T> {
    const response = await makeRequest<T>({ method: 'DELETE', url }, options);
    return response.data;
  },

  /**
   * Generic request method with full control
   */
  async request<T = any>(config: AxiosRequestConfig, options: HttpRequestOptions = {}): Promise<AxiosResponse<T>> {
    return makeRequest<T>(config, options);
  },
};

/**
 * Convenience function for making HTTP requests with timeout
 */
export async function httpRequest<T = any>(config: AxiosRequestConfig, options: HttpRequestOptions = {}): Promise<T> {
  const response = await makeRequest<T>(config, options);
  return response.data;
}
```

##### 5.3.1.3 Timeout Configuration Standards

| Request Type         | Default Timeout | Recommended Range | Use Case                           |
| -------------------- | --------------- | ----------------- | ---------------------------------- |
| Quick API calls      | 5 seconds       | 2-10 seconds      | Status checks, simple queries      |
| Standard API calls   | 30 seconds      | 15-60 seconds     | CRUD operations, data fetching     |
| File uploads         | 120 seconds     | 60-300 seconds    | Large file transfers               |
| Data processing      | 300 seconds     | 180-600 seconds   | Complex operations, reports        |
| Real-time operations | 10 seconds      | 5-30 seconds      | WebSocket fallbacks, quick updates |

##### 5.3.1.4 Usage Examples

```typescript
import { httpClient, httpRequest, HttpTimeoutError, HttpNetworkError } from '@/lib/utils/httpClient';

// Basic usage with default 30s timeout
const users = await httpClient.get<User[]>('/api/users');

// Custom timeout for quick requests
const status = await httpClient.get('/api/health', { timeout: 5000 });

// POST with custom timeout and retry logic
const newUser = await httpClient.post('/api/users', userData, {
  timeout: 10000,
  retryOnTimeout: true,
  retryAttempts: 2,
  retryDelay: 1000,
});

// Error handling
try {
  const data = await httpClient.get('/api/data', { timeout: 5000 });
} catch (error) {
  if (error instanceof HttpTimeoutError) {
    console.error(`Request timed out after ${error.timeout}ms`);
    console.error(`URL: ${error.url}, Method: ${error.method}`);
  } else if (error instanceof HttpNetworkError) {
    console.error('Network error:', error.message);
  }
}

// Generic request with full control
const response = await httpClient.request(
  {
    method: 'GET',
    url: '/api/data',
    params: { page: 1, limit: 10 },
    headers: { Authorization: 'Bearer token' },
  },
  {
    timeout: 15000,
    retryOnTimeout: true,
  }
);
```

##### 5.3.1.5 Legacy API Client Configuration

The existing API client configuration remains available for backward compatibility:

```typescript
// lib/api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  config => {
    // Add auth token
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add tenant header
    const tenantId = getTenantId();
    if (tenantId) {
      config.headers['X-Tenant-Id'] = tenantId;
    }

    // Add correlation ID
    config.headers['X-Correlation-ID'] = generateCorrelationId();

    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Handle token refresh
      return handleTokenRefresh(error);
    }
    return Promise.reject(error);
  }
);
```

#### 5.3.2 Type-Safe API Calls

```typescript
// API types
interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
  errors?: ApiError[];
}

interface ApiError {
  code: string;
  message: string;
  field?: string;
}

// Typed API functions
export const userApi = {
  getUsers: async (params?: GetUsersParams): Promise<User[]> => {
    const { data } = await apiClient.get<ApiResponse<User[]>>('/users', {
      params,
    });
    return data.data;
  },

  createUser: async (user: CreateUserDto): Promise<User> => {
    const { data } = await apiClient.post<ApiResponse<User>>('/users', user);
    return data.data;
  },

  updateUser: async (id: string, updates: UpdateUserDto): Promise<User> => {
    const { data } = await apiClient.put<ApiResponse<User>>(`/users/${id}`, updates);
    return data.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};
```

### 5.4 Real-Time Communication

#### 5.4.1 WebSocket Implementation (SignalR)

The application uses Microsoft SignalR for real-time WebSocket communication, providing automatic reconnection, connection lifecycle management, and
server-pushed notifications.

```typescript
// lib/services/websocket-service.ts
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

class WebSocketService {
  private connection: HubConnection | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  /**
   * Establishes WebSocket connection to the server using SignalR
   * @param accessToken - JWT access token for authentication
   */
  async connect(accessToken: string): Promise<void> {
    const hubUrl = process.env.NEXT_PUBLIC_WS_URL;

    if (!hubUrl) {
      console.warn('WebSocket connection not initialized - NEXT_PUBLIC_WS_URL not configured');
      return;
    }

    if (this.isConnected) {
      console.log('WebSocket already connected');
      return;
    }

    try {
      // Build connection with access token for authentication
      this.connection = new HubConnectionBuilder()
        .withUrl(`${hubUrl}/hubs/notifications`, {
          accessTokenFactory: () => accessToken,
        })
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Information)
        .build();

      this.setupEventHandlers();
      await this.connection.start();
      this.isConnected = true;
      this.reconnectAttempts = 0;
      console.log('WebSocket connected successfully');
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      this.isConnected = false;

      // Attempt to reconnect
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        setTimeout(() => {
          this.connect(accessToken);
        }, this.reconnectDelay * this.reconnectAttempts);
      }
    }
  }

  private setupEventHandlers() {
    if (!this.connection) return;

    this.connection.onclose(() => {
      console.log('SignalR connection closed');
      this.isConnected = false;
    });

    this.connection.onreconnecting(() => {
      console.log('SignalR reconnecting...');
    });

    this.connection.onreconnected(() => {
      console.log('SignalR reconnected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    // Listen for force logout event
    this.connection.on('ForceLogout', (message?: string) => {
      console.log('Received force logout event:', message);
      this.handleForceLogout();
    });
  }

  private async handleForceLogout() {
    const { useAuthStore } = await import('src/lib/stores/auth-store');
    await useAuthStore.getState().clearAuth();

    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  async disconnect(): Promise<void> {
    if (!this.connection) return;

    try {
      await this.connection.stop();
      this.isConnected = false;
      console.log('WebSocket disconnected');
    } catch (error) {
      console.error('Error disconnecting WebSocket:', error);
    }
  }

  isWebSocketConnected(): boolean {
    return this.isConnected;
  }

  async send(methodName: string, ...args: any[]): Promise<void> {
    if (!this.connection || !this.isConnected) {
      throw new Error('WebSocket not connected');
    }
    await this.connection.invoke(methodName, ...args);
  }
}

export const webSocketService = new WebSocketService();
```

### 5.5 Performance Optimization

#### 5.5.1 Code Splitting Strategy

```typescript
// Dynamic imports for route-based splitting
const UserManagement = dynamic(
  () => import('@/modules/user-management'),
  {
    loading: () => <ModuleLoader />,
    ssr: false,
  }
);

// Component-level splitting
const HeavyChart = dynamic(
  () => import('@/components/charts/heavy-chart'),
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  }
);
```

#### 5.5.2 Image Optimization

```typescript
// Next.js Image component usage
import Image from 'next/image';

export const OptimizedImage = ({ src, alt, priority = false }) => {
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={600}
      priority={priority}
      placeholder="blur"
      blurDataURL={generateBlurDataURL()}
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      quality={85}
    />
  );
};
```

#### 5.5.3 Memoization Strategy

```typescript
// Component memoization
export const ExpensiveComponent = memo(({ data, filters }) => {
  // Expensive computations
  const processedData = useMemo(
    () => processComplexData(data, filters),
    [data, filters]
  );

  // Memoized callbacks
  const handleAction = useCallback(
    (item) => {
      performAction(item, filters);
    },
    [filters]
  );

  return <DataDisplay data={processedData} onAction={handleAction} />;
}, arePropsEqual);

// Custom comparison function
function arePropsEqual(prevProps, nextProps) {
  return (
    prevProps.data.id === nextProps.data.id &&
    deepEqual(prevProps.filters, nextProps.filters)
  );
}
```

### 5.6 Error Handling Implementation

The application implements multiple layers of error handling to provide graceful error recovery and user-friendly error messages.

#### 5.6.1 Error Handler Architecture

The error handling system consists of several key components:

- **Error Boundaries**: React Error Boundaries for component-level error catching
- **Next.js Error Pages**: Custom error.tsx for route-level error handling
- **Axios Error Handlers**: Centralized API error handling utilities
- **Error Logging**: Client-side error logging to `/api/log-error` endpoint
- **User-Friendly Messages**: Standardized error messages for different error types

#### 5.6.2 Error Handler Components

##### 5.6.2.1 Error Boundary Component

```typescript
// components/error-boundary.tsx
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error);
      console.error('Component stack:', errorInfo.componentStack);
    }
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <DefaultErrorUI error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

##### 5.6.2.2 Next.js Error Page

```typescript
// app/error.tsx
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Log the error to our error handler
    const logError = async () => {
      try {
        await fetch('/api/log-error', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            error: {
              name: error.name,
              message: error.message,
              stack: error.stack,
            },
            context: {
              page: 'error-boundary',
              digest: error.digest,
              timestamp: new Date().toISOString(),
            },
            level: 'error',
          }),
        });
      } catch (logError) {
        console.error('Failed to log error to server:', logError);
      }
    };
    logError();
  }, [error]);

  return <ErrorUI error={error} reset={reset} />;
}
```

##### 5.6.2.3 Axios Error Handler

```typescript
// lib/utils/axios-error-handler.ts
export const handleAxiosError = (error: unknown, context?: string): string => {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return 'Unable to connect to the server. Please check your connection.';
    } else if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || 'Unknown error';
      return `Server error: ${status} - ${message}`;
    } else if (error.request) {
      return 'No response from server. Please try again.';
    }
  }
  return 'An unexpected error occurred. Please try again.';
};

export const handleApiError = (error: any, customMessages?: { [key: number]: string }): ApiErrorResponse => {
  if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
    return { error: 'Request cancelled', status: 0, message: 'Request was cancelled' };
  }

  if (error?.response) {
    const status = error.response.status;
    const errorData = error.response.data || error.message;
    return {
      error: errorData,
      status: status,
      message: customMessages?.[status] || 'Error Occurred',
    };
  }

  return { error: error, status: 0, message: 'An unexpected error occurred' };
};
```

##### 5.6.2.2 Logger Utility

```typescript
// log/utils/logger.js
const logger = require('./utils/logger');

// Different log levels
logger.error('Database connection failed', { database: 'users' }, error);
logger.warn('High memory usage detected', { memoryUsage: process.memoryUsage() });
logger.info('User login successful', { userId: 'user123', ip: '192.168.1.1' });
logger.debug('Processing request', { url: '/api/users', method: 'GET' });

// Force flush logs
await logger.flush();

// Clean up old log files
await logger.cleanup();
```

##### 5.6.2.3 Data Sanitization

```typescript
// log/utils/sanitizer.js
const { sanitize } = require('./utils/sanitizer');

// Automatically removes sensitive data
const sanitizedData = sanitize({
  username: 'john_doe',
  password: 'secret123',
  email: 'john@example.com',
  creditCard: '4111-1111-1111-1111',
});

// Result: {
//   username: 'john_doe',
//   password: '[REDACTED]',
//   email: '[EMAIL]',
//   creditCard: '[CARD_NUMBER]'
// }
```

#### 5.6.3 Log File Format

Each error is logged as a structured JSON object:

```json
{
  "timestamp": "2024-01-15T14:30:45.123Z",
  "errorId": "550e8400-e29b-41d4-a716-446655440000",
  "level": "error",
  "message": "Database connection failed",
  "error": {
    "name": "ConnectionError",
    "message": "Unable to connect to database",
    "stack": "ConnectionError: Unable to connect to database\n    at connect (/app/db.js:42:15)"
  },
  "request": {
    "url": "/api/users",
    "method": "GET",
    "headers": { "user-agent": "Mozilla/5.0...", "authorization": "[REDACTED]" },
    "query": {},
    "body": {},
    "userAgent": "Mozilla/5.0...",
    "ip": "192.168.1.1"
  },
  "location": {
    "file": "/app/db.js",
    "line": 42,
    "column": 15
  },
  "environment": {
    "nodeEnv": "production",
    "nodeVersion": "18.17.0",
    "nextVersion": "14.0.0"
  },
  "process": {
    "pid": 12345,
    "memoryUsage": { "rss": 45678912, "heapUsed": 15728640 },
    "uptime": 3600
  }
}
```

#### 5.6.4 Next.js Integration

##### 5.6.4.1 API Route Error Handling

```typescript
// src/app/api/users/route.ts
import { withErrorHandling } from '../../../log/nextjs-integration';

const handler = async (req, res) => {
  const users = await fetchUsers();
  res.json(users);
};

export default withErrorHandling(handler, {
  context: { route: 'api/users' },
});
```

##### 5.6.4.2 Client-Side Error Boundary

```typescript
// components/ErrorBoundary.tsx
import { createErrorBoundary } from '../log/nextjs-integration';

const ErrorBoundary = createErrorBoundary({
  fallback: ({ error, errorInfo }) => (
    <div className="error-boundary">
      <h2>Something went wrong</h2>
      <p>We're sorry, but something unexpected happened.</p>
      {process.env.NODE_ENV === 'development' && (
        <details>
          <summary>Error Details</summary>
          <pre>{error.stack}</pre>
        </details>
      )}
    </div>
  ),
  onError: (error, context) => {
    console.error('Error boundary caught error:', error);
  }
});
```

#### 5.6.5 Configuration

The error handler is highly configurable through environment variables:

```bash
# Logging Configuration
LOG_LEVEL=error                    # error, warn, info, debug
ENABLE_CONSOLE_LOGGING=false       # Enable console output
MAX_LOG_FILES=168                  # Number of log files to keep (7 days)
MAX_LOG_FILE_SIZE=104857600        # Max file size in bytes (100MB)

# Error Handling Configuration
ENABLE_GRACEFUL_SHUTDOWN=true      # Enable graceful shutdown on critical errors
MAX_ERRORS_BEFORE_SHUTDOWN=10      # Max errors before shutdown
ERROR_COUNT_WINDOW=60000           # Time window for error counting (ms)
CAPTURE_REQUEST_CONTEXT=true       # Capture request context
CAPTURE_STACK_TRACES=true          # Capture stack traces

# Buffer Configuration
LOG_BUFFER_SIZE=100                # Buffer size for batched writes
LOG_FLUSH_INTERVAL=5000            # Flush interval in milliseconds
```

#### 5.6.6 Error Scenarios Handled

The error handler is designed to handle various error scenarios:

- **File System Errors**: Permission errors, disk space issues, concurrent writes
- **Network Errors**: Connection timeouts, DNS failures, SSL/TLS errors
- **Database Errors**: Connection failures, query timeouts, constraint violations
- **Application Errors**: Uncaught exceptions, unhandled promise rejections, memory leaks
- **Third-party Service Errors**: API failures, rate limiting, authentication errors

#### 5.6.7 Security Features

- **Automatic Sanitization**: Removes sensitive information (passwords, tokens, API keys)
- **Pattern Detection**: Identifies credit cards, SSNs, emails, JWT tokens
- **Configurable Sensitive Fields**: Customizable list of sensitive field names
- **Safe Fallbacks**: Graceful handling of sanitization failures

#### 5.6.8 Monitoring and Alerting

```bash
# View the latest log file
tail -f log/2024-01-15-14.log

# Search for specific errors
grep "error" log/2024-01-15-14.log | jq .

# Count errors by type
cat log/*.log | jq -r '.error.name' | sort | uniq -c

# Monitor memory usage
cat log/*.log | jq 'select(.process.memoryUsage.heapUsed > 100000000)'
```

#### 5.6.9 Error Boundary System

```typescript
// lib/errors/error-boundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { securityLogger } from '@/lib/security/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to security system
    securityLogger.logSecurityEvent({
      eventType: 'security.application.error',
      severity: 'high',
      sessionId: this.getSessionId(),
      ipAddress: this.getClientIP(),
      userAgent: navigator.userAgent,
      timestamp: new Date(),
      details: {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
      },
      correlationId: this.generateCorrelationId(),
    });

    // Send to external error tracking
    if (typeof window !== 'undefined') {
      window.gtag?.('event', 'exception', {
        description: error.message,
        fatal: true,
      });
    }

    // Call custom error handler
    this.props.onError?.(error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            minHeight="100vh"
            bgcolor="grey.50"
          >
            <Card sx={{ maxWidth: 400, width: '100%', p: 3 }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <ErrorOutlineIcon color="error" sx={{ mr: 2 }} />
                  <Typography variant="h6" color="error">
                    Something went wrong
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  We're sorry, but something unexpected happened. Please try refreshing the page.
                </Typography>
                <Button
                  variant="contained"
                  color="error"
                  fullWidth
                  onClick={() => window.location.reload()}
                >
                  Refresh Page
                </Button>
              </CardContent>
            </Card>
          </Box>
        )
      );
    }

    return this.props.children;
  }

  private getSessionId(): string {
    return sessionStorage.getItem('sessionId') || 'anonymous';
  }

  private getClientIP(): string {
    // This would be populated by middleware or API call
    return 'unknown';
  }

  private generateCorrelationId(): string {
    return crypto.randomUUID();
  }
}
```

#### 5.6.2 Global Error Handler

```typescript
// lib/errors/global-handler.ts
interface ErrorContext {
  userId?: string;
  sessionId: string;
  route: string;
  timestamp: Date;
  userAgent: string;
  correlationId: string;
}

class GlobalErrorHandler {
  private static instance: GlobalErrorHandler;

  static getInstance(): GlobalErrorHandler {
    if (!GlobalErrorHandler.instance) {
      GlobalErrorHandler.instance = new GlobalErrorHandler();
    }
    return GlobalErrorHandler.instance;
  }

  init() {
    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', event => {
      this.handleError(event.reason, 'unhandled_promise_rejection');
    });

    // Handle uncaught errors
    window.addEventListener('error', event => {
      this.handleError(event.error, 'uncaught_error', {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    // Handle React errors (if not caught by Error Boundary)
    window.addEventListener('error', event => {
      if (event.error?.stack?.includes('react')) {
        this.handleError(event.error, 'react_error');
      }
    });
  }

  handleError(error: any, type: string, context: any = {}) {
    const errorContext: ErrorContext = {
      userId: this.getCurrentUserId(),
      sessionId: this.getSessionId(),
      route: window.location.pathname,
      timestamp: new Date(),
      userAgent: navigator.userAgent,
      correlationId: crypto.randomUUID(),
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('[Global Error Handler]', {
        error,
        type,
        context,
        errorContext,
      });
    }

    // Send to error tracking service
    this.sendToErrorTracking(error, type, { ...context, ...errorContext });

    // Send to security logging
    securityLogger.logSecurityEvent({
      eventType: 'security.application.error',
      severity: this.determineSeverity(error, type),
      userId: errorContext.userId,
      sessionId: errorContext.sessionId,
      ipAddress: 'unknown',
      userAgent: errorContext.userAgent,
      timestamp: errorContext.timestamp,
      details: {
        errorType: type,
        errorMessage: error?.message || 'Unknown error',
        errorStack: error?.stack,
        route: errorContext.route,
        ...context,
      },
      correlationId: errorContext.correlationId,
    });
  }

  private determineSeverity(error: any, type: string): 'low' | 'medium' | 'high' | 'critical' {
    if (type === 'security_violation' || error?.message?.includes('security')) {
      return 'critical';
    }
    if (type === 'api_error' || error?.status >= 500) {
      return 'high';
    }
    if (type === 'validation_error' || error?.status >= 400) {
      return 'medium';
    }
    return 'low';
  }

  private async sendToErrorTracking(error: any, type: string, context: any) {
    try {
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          error: {
            message: error?.message,
            stack: error?.stack,
            name: error?.name,
          },
          type,
          context,
        }),
      });
    } catch (sendError) {
      console.error('Failed to send error to tracking service:', sendError);
    }
  }

  private getCurrentUserId(): string | undefined {
    // Get from auth context or local storage
    return localStorage.getItem('userId') || undefined;
  }

  private getSessionId(): string {
    return sessionStorage.getItem('sessionId') || crypto.randomUUID();
  }
}

export const globalErrorHandler = GlobalErrorHandler.getInstance();
```

### 5.7 Development & Testing Environment Logging

#### 5.7.1 Environment-Specific Logging Configuration

```typescript
// lib/logging/logger.ts
import winston from 'winston';

const isDevelopment = process.env.NODE_ENV === 'development';
const isTest = process.env.NODE_ENV === 'test';

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
);

const logger = winston.createLogger({
  level: isDevelopment ? 'debug' : 'info',
  format: logFormat,
  defaultMeta: {
    service: 'augment-frontend',
    environment: process.env.NODE_ENV,
    version: process.env.NEXT_PUBLIC_VERSION,
  },
  transports: [
    // Development: Console logging with colors
    ...(isDevelopment
      ? [
          new winston.transports.Console({
            format: winston.format.combine(winston.format.colorize(), winston.format.simple()),
          }),
        ]
      : []),

    // Testing: File logging for test analysis
    ...(isTest
      ? [
          new winston.transports.File({
            filename: 'logs/test-error.log',
            level: 'error',
          }),
          new winston.transports.File({
            filename: 'logs/test-combined.log',
          }),
        ]
      : []),

    // Production: External logging service
    ...(!isDevelopment && !isTest
      ? [
          new winston.transports.Http({
            host: process.env.LOG_SERVICE_HOST,
            port: process.env.LOG_SERVICE_PORT,
            path: '/logs',
          }),
        ]
      : []),
  ],
  // Exception handling
  exceptionHandlers: [new winston.transports.File({ filename: 'logs/exceptions.log' })],
  rejectionHandlers: [new winston.transports.File({ filename: 'logs/rejections.log' })],
});

// Development-specific enhancements
if (isDevelopment) {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp({ format: 'HH:mm:ss' }),
        winston.format.printf(info => {
          const { timestamp, level, message, ...meta } = info;
          const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
          return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
        })
      ),
    })
  );
}

export default logger;
```

### 5.8 Security Implementation

#### 5.6.1 Content Security Policy

```typescript
// next.config.js
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.googletagmanager.com;
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: https:;
      font-src 'self' data:;
      connect-src 'self' ${process.env.NEXT_PUBLIC_API_URL} wss://*.augment.com;
      frame-ancestors 'none';
      base-uri 'self';
      form-action 'self';
    `
      .replace(/\s{2,}/g, ' ')
      .trim(),
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];
```

#### 5.6.2 Input Sanitization

```typescript
// lib/security/sanitize.ts
import DOMPurify from 'isomorphic-dompurify';

export const sanitizeInput = (input: string): string => {
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
};

export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ADD_ATTR: ['target="_blank"', 'rel="noopener noreferrer"'],
  });
};

// XSS protection in components
export const SafeHtml = ({ content }: { content: string }) => {
  const sanitized = sanitizeHtml(content);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};
```

### 5.7 Accessibility Implementation

#### 5.7.1 WCAG 2.1 AA Compliance

```typescript
// Accessibility utilities
export const a11y = {
  // Skip navigation
  skipToMain: () => (
    <a href="#main-content" className="sr-only focus:not-sr-only">
      Skip to main content
    </a>
  ),

  // Live regions
  announceToScreenReader: (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', priority);
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);
  },

  // Focus management
  trapFocus: (element: HTMLElement) => {
    const focusableElements = element.querySelectorAll(
      'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
    );
    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

    element.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstFocusable) {
          lastFocusable.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === lastFocusable) {
          firstFocusable.focus();
          e.preventDefault();
        }
      }
    });
  },
};
```

### 5.8 Internationalization (i18n)

#### 5.8.1 Multi-Language Support

```typescript
// i18n configuration
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

export const i18n = createInstance({
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: ['en', 'es', 'fr', 'de'],

  interpolation: {
    escapeValue: false,
  },

  resources: {
    en: {
      translation: {
        common: {
          save: 'Save',
          cancel: 'Cancel',
          delete: 'Delete',
        },
        users: {
          title: 'Users',
          createUser: 'Create User',
          editUser: 'Edit User',
        },
      },
    },
  },
});

// Usage in components
export const UserPage = () => {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t('users.title')}</h1>
      <Button>{t('users.createUser')}</Button>
    </div>
  );
};
```

### 5.9 Enhanced Testing Strategy

#### 5.9.1 Unit Testing with JEST, Faker.js, MSW & Jest-extended

**Jest** serves as the core testing framework, providing a robust foundation for JavaScript testing with features like test runners, mocking capabilities, and
code coverage reporting. It enables developers to write reliable unit tests that validate individual component functionality and business logic.

**Faker.js** is utilized for generating realistic test data, eliminating the need for hardcoded test values. This tool creates diverse, randomized data that
mimics real-world scenarios, ensuring tests are more comprehensive and less brittle. It helps identify edge cases and improves test reliability by providing
varied input data.

**MSW (Mock Service Worker)** revolutionizes API testing by intercepting network requests at the service worker level. This approach allows developers to test
components in isolation without depending on actual backend services, making tests faster, more reliable, and independent of external dependencies. MSW enables
testing of various API scenarios including success responses, error conditions, and edge cases.

**Jest-extended** enhances Jest's built-in matchers with additional assertion methods, making tests more readable and expressive. It provides matchers for
arrays, objects, and other data types that make test assertions more intuitive and reduce the need for complex custom matchers.

#### 5.9.2 Test Factory Pattern with Faker.js

The **Factory Pattern** combined with Faker.js creates a systematic approach to test data generation. This pattern provides several key benefits:

- **Consistency**: Ensures all test data follows the same structure and validation rules
- **Maintainability**: Centralizes data creation logic, making it easier to update when data models change
- **Flexibility**: Allows easy customization of specific fields while maintaining realistic defaults
- **Scalability**: Enables generation of multiple test records with variations for comprehensive testing scenarios

This approach eliminates the maintenance burden of manually creating test data and ensures that tests remain valid even when the underlying data models evolve.

#### 5.9.3 MSW API Mocking Setup

**MSW API Mocking** provides a comprehensive solution for testing API interactions without external dependencies. Key advantages include:

- **Realistic Testing**: Intercepts actual HTTP requests, making tests more representative of real-world behavior
- **Isolation**: Tests run independently of backend services, eliminating flaky tests due to network issues
- **Scenario Coverage**: Enables testing of various API responses including success, error, and edge cases
- **Performance**: Faster test execution since no actual network calls are made
- **Reliability**: Consistent test results regardless of backend service availability

This approach ensures that frontend components are thoroughly tested against various API scenarios, improving overall application reliability.

#### 5.9.4 Jest Configuration with Jest-extended

**Jest Configuration** establishes the testing environment and standards for the project. Key benefits include:

- **Environment Setup**: Configures jsdom environment for React component testing
- **Coverage Standards**: Enforces minimum coverage thresholds to ensure comprehensive testing
- **Path Mapping**: Simplifies imports with alias configuration for cleaner test code
- **Performance**: Optimizes test execution with SWC transformation for faster builds
- **Quality Gates**: Ensures consistent testing practices across the development team

**Jest-extended Integration** enhances the testing experience by providing additional matchers that make assertions more readable and expressive, reducing the
cognitive load on developers writing tests.

#### 5.9.5 Load Testing with Artillery & k6

**Artillery** is a powerful load testing tool designed for testing web applications and APIs. It provides:

- **Realistic Load Simulation**: Creates authentic user behavior patterns with configurable arrival rates and scenarios
- **Performance Validation**: Measures response times, throughput, and error rates under various load conditions
- **Scalability Testing**: Validates application performance as user load increases
- **Business Logic Testing**: Tests complete user workflows rather than isolated endpoints
- **CI/CD Integration**: Enables automated performance testing in deployment pipelines

**k6** offers advanced load testing capabilities with JavaScript-based scripting:

- **Flexible Scripting**: Allows complex test scenarios with custom logic and data manipulation
- **Performance Metrics**: Provides detailed performance analysis with customizable thresholds
- **Cloud Integration**: Supports distributed testing across multiple geographic locations
- **Real-time Monitoring**: Offers live performance metrics during test execution
- **Threshold Validation**: Automatically fails tests when performance criteria are not met

Both tools work together to ensure the application can handle expected production loads and maintain performance standards.

#### 5.9.6 Test Coverage Requirements

The comprehensive testing strategy ensures application quality through multiple testing layers:

- **Unit Tests (80% coverage)**: Validates individual component functionality and business logic with Jest-extended matchers for comprehensive assertions
- **Integration Tests**: Tests critical user paths with MSW mocking to ensure components work correctly together
- **E2E Tests**: Validates complete business workflows with Playwright to ensure end-to-end functionality
- **Load Tests**: Performance validation with Artillery & k6 to ensure scalability and performance requirements are met
- **Security Tests**: OWASP Dependency Check integration for vulnerability scanning
  - Automated dependency vulnerability assessment with CVSS scoring
  - Pre-commit security validation via husky hooks
  - CI/CD pipeline integration with GitHub Actions
  - Multiple scan types: quick (dev), standard (CI), full (weekly), production (deploy)
- **Accessibility Tests**: WCAG 2.1 AA compliance with jest-axe to ensure the application is accessible to all users
- **HTTP Client Tests**: Comprehensive timeout, retry logic, and error handling validation for the HTTP client utility

This multi-layered approach provides comprehensive coverage across functional, performance, security, and accessibility requirements, ensuring a robust and
reliable application.

---

## 6. Infrastructure & Deployment

### 6.1 Build & Bundle Configuration

```javascript
// next.config.js
const nextConfig = {
  reactStrictMode: false, // Currently disabled
  transpilePackages: ['ui'],
  output: 'standalone',
  serverExternalPackages: [],

  experimental: {
    turbopackFileSystemCacheForDev: true,
  },

  typescript: {
    ignoreBuildErrors: false,
  },

  // Image optimization configuration
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.augmentgroup.ai',
      },
      {
        protocol: 'https',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },

  webpack: (config, { isServer }) => {
    // Exclude test files from build
    config.module.rules.push({
      test: /\.(test|spec)\.(ts|tsx|js|jsx)$/,
      use: 'ignore-loader',
    });

    return config;
  },

  // Security headers (environment-aware)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: getSecurityHeaders(),
      },
    ];
  },
};
```

### 6.2 Container Configuration

```dockerfile
# Multi-stage build
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### 6.3 CI/CD Pipeline

```yaml
# .github/workflows/frontend-pipeline.yml
name: Frontend CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'
  PNPM_VERSION: '9'

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install

      - name: Type check
        run: pnpm type-check

      - name: Lint
        run: pnpm lint

      - name: Unit tests
        run: pnpm test:coverage

      - name: Build
        run: pnpm build

  e2e:
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install

      - name: Install Playwright
        run: pnpm exec playwright install --with-deps

      - name: Run E2E tests
        run: pnpm e2e

      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/

  deploy:
    runs-on: ubuntu-latest
    needs: [quality, e2e]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Production
        run: |
          # Deploy to Vercel/AWS/Azure
          echo "Deploying to production..."
```

### 5.10 Security Event Logging

#### 5.10.1 Security Event Categories

```typescript
// Security event logging system
interface SecurityEvent {
  eventType: SecurityEventType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  sessionId: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  details: Record<string, any>;
  correlationId: string;
}

enum SecurityEventType {
  // Authentication Events
  LOGIN_SUCCESS = 'auth.login.success',
  LOGIN_FAILURE = 'auth.login.failure',
  LOGOUT = 'auth.logout',
  TOKEN_REFRESH = 'auth.token.refresh',
  TOKEN_EXPIRED = 'auth.token.expired',
  ACCOUNT_LOCKED = 'auth.account.locked',

  // Authorization Events
  UNAUTHORIZED_ACCESS = 'authz.unauthorized.access',
  PRIVILEGE_ESCALATION = 'authz.privilege.escalation',
  PERMISSION_DENIED = 'authz.permission.denied',

  // Rate Limiting Events
  RATE_LIMIT_EXCEEDED = 'rate.limit.exceeded',
  SUSPICIOUS_ACTIVITY = 'security.suspicious.activity',

  // Data Access Events
  SENSITIVE_DATA_ACCESS = 'data.sensitive.access',
  DATA_EXPORT = 'data.export',
  BULK_OPERATION = 'data.bulk.operation',

  // Security Policy Events
  CSP_VIOLATION = 'security.csp.violation',
  XSS_ATTEMPT = 'security.xss.attempt',
  CSRF_ATTEMPT = 'security.csrf.attempt',
}
```

#### 5.10.2 Logging Implementation

```typescript
// lib/security/logger.ts
class SecurityLogger {
  private static instance: SecurityLogger;

  static getInstance(): SecurityLogger {
    if (!SecurityLogger.instance) {
      SecurityLogger.instance = new SecurityLogger();
    }
    return SecurityLogger.instance;
  }

  logSecurityEvent(event: SecurityEvent): void {
    const enrichedEvent = {
      ...event,
      environment: process.env.NODE_ENV,
      applicationVersion: process.env.NEXT_PUBLIC_VERSION,
      tenantId: this.getCurrentTenantId(),
    };

    // Send to multiple destinations
    this.sendToSIEM(enrichedEvent);
    this.sendToMetrics(enrichedEvent);
    this.sendToAlerts(enrichedEvent);

    // Local logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('[SECURITY EVENT]', enrichedEvent);
    }
  }

  private sendToSIEM(event: SecurityEvent): void {
    // Send to Security Information and Event Management system
    fetch('/api/security/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }).catch(error => {
      console.error('Failed to send security event to SIEM:', error);
    });
  }

  private sendToMetrics(event: SecurityEvent): void {
    // Send metrics to monitoring system
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'security_event', {
        event_category: event.eventType,
        event_label: event.severity,
        custom_parameter_correlation_id: event.correlationId,
      });
    }
  }

  private sendToAlerts(event: SecurityEvent): void {
    // Trigger alerts for critical events
    if (event.severity === 'critical') {
      fetch('/api/alerts/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
    }
  }
}

export const securityLogger = SecurityLogger.getInstance();
```

#### 5.10.3 Security Event Monitoring

- **Real-time Alerts**: Critical security events trigger immediate notifications
- **Anomaly Detection**: Machine learning-based pattern recognition for unusual activity
- **Event Correlation**: Link related security events across user sessions
- **Retention Policy**: Security logs retained for 2 years minimum
- **Compliance Reporting**: Automated GDPR, SOX, and industry-specific compliance reports

---

## 7. Monitoring & Observability

### 7.1 Client-Side Monitoring

```typescript
// lib/monitoring/performance.ts
export const reportWebVitals = (metric: any) => {
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    id: metric.id,
    navigationType: metric.navigationType,
  });

  // Send to analytics endpoint
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', body);
  }
};

// Error tracking with Sentry
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  integrations: [new Sentry.BrowserTracing(), new Sentry.Replay()],
});
```

### 7.2 Cookie Management Implementation

#### 7.2.1 Secure Cookie Handling

```typescript
// lib/cookies/cookie-manager.ts
import Cookies from 'js-cookie';
import { z } from 'zod';

interface CookieOptions {
  expires?: number | Date;
  domain?: string;
  path?: string;
  secure?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
  httpOnly?: boolean; // Note: Cannot be set via JS, server-side only
}

const DEFAULT_COOKIE_OPTIONS: CookieOptions = {
  expires: 7, // 7 days
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

class SecureCookieManager {
  private static instance: SecureCookieManager;
  private consentGiven = false;
  private essentialCookies = new Set(['session', 'csrf', 'auth']);

  static getInstance(): SecureCookieManager {
    if (!SecureCookieManager.instance) {
      SecureCookieManager.instance = new SecureCookieManager();
    }
    return SecureCookieManager.instance;
  }

  constructor() {
    this.initializeConsentStatus();
  }

  private initializeConsentStatus() {
    const consent = localStorage.getItem('cookie-consent');
    this.consentGiven = consent === 'accepted';
  }

  setConsent(granted: boolean) {
    this.consentGiven = granted;
    localStorage.setItem('cookie-consent', granted ? 'accepted' : 'rejected');

    if (!granted) {
      this.clearNonEssentialCookies();
    }
  }

  set<T = string>(name: string, value: T, options: CookieOptions = {}, isEssential = false): boolean {
    // Check consent for non-essential cookies
    if (!isEssential && !this.consentGiven && !this.essentialCookies.has(name)) {
      console.warn(`Cookie '${name}' not set: User consent not given`);
      return false;
    }

    const cookieOptions = {
      ...DEFAULT_COOKIE_OPTIONS,
      ...options,
    };

    try {
      const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
      Cookies.set(name, serializedValue, cookieOptions);
      return true;
    } catch (error) {
      console.error(`Failed to set cookie '${name}':`, error);
      return false;
    }
  }

  get<T = string>(name: string, schema?: z.ZodSchema<T>): T | null {
    try {
      const value = Cookies.get(name);
      if (!value) return null;

      const parsedValue = this.tryParseJSON(value);

      if (schema) {
        const result = schema.safeParse(parsedValue);
        if (!result.success) {
          console.warn(`Cookie '${name}' validation failed:`, result.error);
          this.remove(name); // Remove invalid cookie
          return null;
        }
        return result.data;
      }

      return parsedValue as T;
    } catch (error) {
      console.error(`Failed to get cookie '${name}':`, error);
      return null;
    }
  }

  remove(name: string, options: Pick<CookieOptions, 'domain' | 'path'> = {}) {
    Cookies.remove(name, {
      path: '/',
      ...options,
    });
  }

  private tryParseJSON(value: string): any {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  private clearNonEssentialCookies() {
    const allCookies = Cookies.get();
    Object.keys(allCookies).forEach(cookieName => {
      if (!this.essentialCookies.has(cookieName)) {
        this.remove(cookieName);
      }
    });
  }

  // Utility methods for common cookie operations
  setUserPreferences(preferences: any) {
    return this.set('user-preferences', preferences, { expires: 365 });
  }

  getUserPreferences() {
    return this.get('user-preferences');
  }

  setSessionData(sessionData: any) {
    return this.set('session', sessionData, { expires: 1 }, true); // 1 day, essential
  }

  getSessionData() {
    return this.get('session');
  }

  setAuthToken(token: string) {
    return this.set(
      'auth-token',
      token,
      {
        expires: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
        secure: true,
        sameSite: 'strict',
      },
      true
    );
  }

  getAuthToken(): string | null {
    return this.get('auth-token');
  }
}

export const cookieManager = SecureCookieManager.getInstance();
```

#### 7.2.2 Cookie Consent Banner Component

```typescript
// components/cookies/cookie-consent-banner.tsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cookieManager } from '@/lib/cookies/cookie-manager';

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Link,
  Stack,
  Paper,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export const CookieConsentBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    cookieManager.setConsent(true);
    setShowBanner(false);
  };

  const handleRejectAll = () => {
    cookieManager.setConsent(false);
    setShowBanner(false);
  };

  const handleCustomize = () => {
    setShowDetails(!showDetails);
  };

  if (!showBanner) return null;

  return (
    <Paper
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1300,
        p: 2,
        borderTop: 1,
        borderColor: 'divider',
        boxShadow: 3,
      }}
    >
      <Card sx={{ maxWidth: 1200, mx: 'auto' }}>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Cookie Preferences
              </Typography>
              <Typography variant="body2" color="text.secondary">
                We use cookies to enhance your experience, analyze site traffic, and personalize content.
                You can accept all cookies or customize your preferences.
              </Typography>
            </Box>

            {showDetails && (
              <Stack spacing={1}>
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2">Essential Cookies</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" color="text.secondary">
                      Required for the website to function properly. Cannot be disabled.
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2">Analytics Cookies</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" color="text.secondary">
                      Help us understand how visitors interact with our website.
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2">Marketing Cookies</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" color="text.secondary">
                      Used to provide personalized advertisements and content.
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Stack>
            )}

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              alignItems="stretch"
            >
              <Button
                variant="contained"
                onClick={handleAcceptAll}
                sx={{ flex: 1 }}
              >
                Accept All
              </Button>
              <Button
                variant="outlined"
                onClick={handleRejectAll}
                sx={{ flex: 1 }}
              >
                Reject All
              </Button>
              <Button
                variant="text"
                onClick={handleCustomize}
                sx={{ flex: 1 }}
              >
                {showDetails ? 'Hide Details' : 'Customize'}
              </Button>
            </Stack>

            <Typography variant="caption" color="text.secondary">
              For more information, please read our{' '}
              <Link href="/privacy-policy" underline="always">
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link href="/cookie-policy" underline="always">
                Cookie Policy
              </Link>
              .
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Paper>
  );
};
```

### 7.3 PostHog Analytics Integration

#### 7.3.1 PostHog Setup and Configuration

```typescript
// lib/analytics/posthog-client.ts
import posthog from 'posthog-js';
import { cookieManager } from '@/lib/cookies/cookie-manager';

class PostHogAnalytics {
  private static instance: PostHogAnalytics;
  private initialized = false;

  static getInstance(): PostHogAnalytics {
    if (!PostHogAnalytics.instance) {
      PostHogAnalytics.instance = new PostHogAnalytics();
    }
    return PostHogAnalytics.instance;
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;

    const consent = localStorage.getItem('cookie-consent');
    if (consent !== 'accepted') {
      console.log('PostHog not initialized: Cookie consent not given');
      return;
    }

    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      loaded: posthog => {
        if (process.env.NODE_ENV === 'development') {
          posthog.debug();
        }
      },
      capture_pageview: false, // We'll handle this manually
      disable_session_recording: process.env.NODE_ENV === 'development',
      autocapture: {
        dom_event_allowlist: ['click', 'change', 'submit'],
        css_selector_allowlist: ['.ph-capture'],
      },
      session_recording: {
        maskAllInputs: true,
        maskAllText: false,
        recordCrossOriginIframes: false,
      },
      person_profiles: 'identified_only',
      bootstrap: {
        distinctID: cookieManager.get('ph_distinct_id'),
      },
    });

    this.initialized = true;
  }

  identify(userId: string, properties?: Record<string, any>) {
    if (!this.initialized) return;
    posthog.identify(userId, properties);
  }

  trackEvent(eventName: string, properties?: Record<string, any>) {
    if (!this.initialized) return;
    posthog.capture(eventName, {
      ...properties,
      timestamp: new Date(),
    });
  }

  trackPageView(path?: string) {
    if (!this.initialized) return;
    posthog.capture('$pageview', {
      $current_url: path || window.location.href,
    });
  }

  setUserProperties(properties: Record<string, any>) {
    if (!this.initialized) return;
    posthog.people.set(properties);
  }

  startFeatureFlag(flagKey: string): boolean {
    if (!this.initialized) return false;
    return posthog.isFeatureEnabled(flagKey);
  }

  getFeatureFlag(flagKey: string, defaultValue?: any): any {
    if (!this.initialized) return defaultValue;
    return posthog.getFeatureFlag(flagKey, defaultValue);
  }

  reset() {
    if (!this.initialized) return;
    posthog.reset();
  }

  // Business-specific tracking methods
  trackUserLogin(userId: string, method: string) {
    this.trackEvent('user_login', {
      user_id: userId,
      login_method: method,
    });
  }

  trackUserSignup(userId: string, source: string) {
    this.trackEvent('user_signup', {
      user_id: userId,
      signup_source: source,
    });
  }

  trackFeatureUsage(featureName: string, userId?: string) {
    this.trackEvent('feature_used', {
      feature_name: featureName,
      user_id: userId,
    });
  }

  trackError(errorType: string, errorMessage: string, context?: Record<string, any>) {
    this.trackEvent('error_occurred', {
      error_type: errorType,
      error_message: errorMessage,
      ...context,
    });
  }
}

export const analytics = PostHogAnalytics.getInstance();
```

#### 7.3.2 Feature Flag Implementation

```typescript
// hooks/use-feature-flag.ts
import { useState, useEffect } from 'react';
import { analytics } from '@/lib/analytics/posthog-client';

export function useFeatureFlag(flagKey: string, defaultValue: any = false) {
  const [flagValue, setFlagValue] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkFlag = () => {
      const value = analytics.getFeatureFlag(flagKey, defaultValue);
      setFlagValue(value);
      setIsLoading(false);
    };

    // Check immediately
    checkFlag();

    // Set up listener for flag changes
    const interval = setInterval(checkFlag, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [flagKey, defaultValue]);

  return { flagValue, isLoading };
}

// Usage example
export const FeatureGatedComponent: React.FC = () => {
  const { flagValue: showNewFeature, isLoading } = useFeatureFlag('new-dashboard-design', false);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {showNewFeature ? (
        <NewDashboard />
      ) : (
        <OldDashboard />
      )}
    </div>
  );
};
```

---

## 8. Development Guidelines

### 8.1 Code Standards

#### 8.1.1 TypeScript Configuration

**Current Implementation**: TypeScript strict mode is currently disabled to allow gradual migration. The configuration uses a more permissive setup:

```json
{
  "compilerOptions": {
    "target": "es6",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "strict": false,
    "noImplicitAny": false,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "noImplicitReturns": false,
    "noFallthroughCasesInSwitch": false,
    "noUncheckedIndexedAccess": false,
    "useUnknownInCatchVariables": false,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"],
      "@/hooks/*": ["./src/lib/hooks/*"],
      "@/stores/*": ["./src/lib/stores/*"],
      "@/utils/*": ["./src/lib/utils/*"],
      "@/providers/*": ["./src/providers/*"]
    }
  }
}
```

**Note**: The project is configured with strict mode disabled (`strict: false`) to allow for gradual migration. Future work should include enabling strict mode
incrementally.

#### 8.1.2 ESLint Configuration with Prettier Integration

```json
{
  "extends": ["next/core-web-vitals", "plugin:prettier/recommended"],
  "plugins": ["prettier"],
  "rules": {
    "prettier/prettier": "error",
    "react-hooks/exhaustive-deps": "error",
    "react/no-unescaped-entities": "off",
    "prefer-const": "error",
    "no-var": "error",
    "no-unused-vars": "warn"
  },
  "parserOptions": {
    "ecmaVersion": 2022,
    "sourceType": "module"
  }
}
```

#### 8.1.3 ESLint and Prettier Dependencies

```json
{
  "devDependencies": {
    "eslint": "^8.57.0",
    "eslint-config-next": "15.5.2",
    "eslint-config-prettier": "^latest",
    "eslint-plugin-prettier": "^latest",
    "@typescript-eslint/eslint-plugin": "^7.18.0",
    "@typescript-eslint/parser": "^7.18.0",
    "prettier": "^3.3.3"
  }
}
```

#### 8.1.4 Prettier Implementation

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 160,
  "tabWidth": 2,
  "useTabs": false,
  "quoteProps": "as-needed",
  "jsxSingleQuote": true,
  "bracketSpacing": true,
  "bracketSameLine": false,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "embeddedLanguageFormatting": "auto",
  "htmlWhitespaceSensitivity": "css",
  "insertPragma": false,
  "requirePragma": false,
  "proseWrap": "preserve",
  "overrides": [
    {
      "files": "*.{js,jsx,ts,tsx}",
      "options": {
        "parser": "typescript"
      }
    },
    {
      "files": "*.json",
      "options": {
        "parser": "json",
        "printWidth": 80
      }
    },
    {
      "files": "*.md",
      "options": {
        "parser": "markdown",
        "printWidth": 160,
        "proseWrap": "always"
      }
    }
  ]
}
```

#### 8.1.5 Code Formatting Integration

```json
{
  "scripts": {
    "format": "prettier --write .",
    "lint:format": "prettier --check .",
    "lint": "next lint",
    "lint:fix": "next lint --fix",
    "type-check": "tsc --noEmit"
  }
}
```

**Available Commands:**

- `pnpm run format` - Format all files with Prettier
- `pnpm run lint:format` - Check if files are properly formatted
- `pnpm run lint` - Run ESLint checks
- `pnpm run lint:fix` - Run ESLint with auto-fix

### 8.2 Git Workflow

```bash
# Branch naming convention
feature/JIRA-123-user-authentication
bugfix/JIRA-456-fix-login-error
hotfix/JIRA-789-critical-security-patch

# Commit message format
feat: add user authentication module
fix: resolve login timeout issue
perf: optimize bundle size
docs: update API documentation
test: add user service tests
```

---

## 9. Acceptance Criteria

### 9.1 Performance Criteria

- [ ] First Contentful Paint < 1.5s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Time to Interactive < 3s
- [ ] Cumulative Layout Shift < 0.1
- [ ] Initial bundle size < 200KB
- [ ] 100% Lighthouse accessibility score

### 9.2 Quality Criteria

- [ ] TypeScript strict mode enabled (currently disabled for gradual migration)
- [ ] 80% test coverage minimum
- [ ] Zero critical security vulnerabilities (OWASP Dependency Check passing)
- [ ] All ESLint rules passing
- [ ] Storybook documentation complete
- [ ] Error boundaries properly configured and tested
- [ ] Error logging system operational (client-side error logging to /api/log-error)

### 9.3 Browser Compatibility

- [ ] Chrome 90+ tested
- [ ] Firefox 88+ tested
- [ ] Safari 14+ tested
- [ ] Edge 90+ tested
- [ ] Mobile responsive (320px-4K)

### 9.4 Feature Completion

- [ ] Authentication flow implemented
- [ ] User management CRUD operations
- [ ] Real-time notifications working
- [ ] Multi-tenant support functional
- [ ] Offline mode capability

---

## 10. Risk Mitigation

### 10.1 Technical Risks

| Risk                     | Impact                  | Mitigation Strategy                                                 |
| ------------------------ | ----------------------- | ------------------------------------------------------------------- |
| Bundle size growth       | Performance degradation | Implement strict bundle budgets, code splitting                     |
| API latency              | Poor UX                 | Implement optimistic updates, caching strategies                    |
| Browser incompatibility  | User loss               | Progressive enhancement, polyfills                                  |
| Security vulnerabilities | Data breach             | OWASP Dependency Check, regular security audits, dependency updates |

### 10.2 Performance Risks

- **Large Data Sets**: Implement virtual scrolling
- **Memory Leaks**: Use React DevTools Profiler
- **Slow Initial Load**: Server-side rendering critical paths
- **Network Failures**: Offline-first architecture

---

## 12. Appendix

### 12.1 Frontend Dependencies

```json
{
  "dependencies": {
    "next": "^16.0.7",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "typescript": "5.9.3",
    "@tanstack/react-query": "^5.89.0",
    "@tanstack/react-query-devtools": "^5.89.0",
    "zustand": "5.0.9",
    "axios": "^1.12.2",
    "@mui/material": "^5.15.0",
    "@mui/icons-material": "^5.15.0",
    "@mui/lab": "^5.0.0-alpha.170",
    "@mui/x-charts": "^7.22.2",
    "@mui/x-data-grid": "^7.22.2",
    "@mui/x-data-grid-premium": "^7.22.2",
    "@mui/x-data-grid-pro": "^7.22.2",
    "@mui/x-date-pickers": "^7.22.2",
    "@mui/x-date-pickers-pro": "^7.22.2",
    "@mui/x-license": "^7.22.2",
    "@emotion/react": "11.11.1",
    "@emotion/styled": "11.11.0",
    "@emotion/cache": "11.11.0",
    "@emotion/server": "11.11.0",
    "styled-components": "^6.1.11",
    "react-hook-form": "^7.62.0",
    "zod": "^4.1.8",
    "yup": "1.7.1",
    "date-fns": "2.30.0",
    "dayjs": "^1.11.13",
    "clsx": "^2.1.0",
    "js-cookie": "3.0.5",
    "posthog-js": "^1.96.1",
    "isomorphic-dompurify": "^2.6.0",
    "winston": "^3.11.0",
    "@microsoft/signalr": "^9.0.6",
    "devextreme": "^23.1.3",
    "devextreme-react": "^23.1.3",
    "devexpress-gantt": "4.1.56",
    "devexpress-diagram": "2.2.10",
    "dhtmlx-gantt": "^8.0.9",
    "firebase": "9.23.0",
    "@auth0/auth0-spa-js": "2.0.8",
    "@aws-amplify/auth": "5.5.3",
    "aws-amplify": "5.3.3",
    "i18next": "23.2.7",
    "react-i18next": "13.0.1",
    "react-hot-toast": "2.4.1",
    "react-dropzone": "14.3.8",
    "react-google-recaptcha-enterprise": "^1.0.3",
    "apexcharts": "3.49.2",
    "echarts": "^6.0.0",
    "echarts-for-react": "^3.0.5",
    "react-apexcharts": "1.4.1",
    "@react-google-maps/api": "^2.19.3",
    "@vis.gl/react-google-maps": "^1.0.2",
    "mapbox-gl": "2.15.0",
    "react-map-gl": "7.1.1",
    "leaflet": "^1.9.4",
    "react-leaflet": "^5.0.0",
    "@fullcalendar/core": "6.1.8",
    "@fullcalendar/react": "6.1.8",
    "@fullcalendar/daygrid": "6.1.8",
    "@fullcalendar/timegrid": "6.1.8",
    "@fullcalendar/interaction": "6.1.8",
    "@fullcalendar/list": "6.1.8",
    "@fullcalendar/timeline": "6.1.8",
    "react-quill": "2.0.0",
    "react-draft-wysiwyg": "1.15.0",
    "draft-js": "0.11.7",
    "react-beautiful-dnd": "13.1.1",
    "exceljs": "^4.4.0",
    "jspdf": "2.5.1",
    "jspdf-autotable": "3.8.2",
    "html2canvas": "^1.4.1",
    "react-markdown": "^9.0.1",
    "react-syntax-highlighter": "15.5.0",
    "simplebar-react": "3.2.4",
    "nprogress": "0.2.0",
    "numeral": "2.0.6",
    "uuid": "^13.0.0",
    "uuidv7": "^1.0.2",
    "jose": "^5.2.0",
    "immer": "10.1.1",
    "lodash.debounce": "4.0.8",
    "lodash.throttle": "4.1.1"
  },
  "devDependencies": {
    "@types/js-cookie": "3.0.3",
    "@types/node": "22.8.7",
    "@types/react": "19.0.2",
    "@types/react-dom": "19.2.3",
    "@types/uuid": "^11.0.0",
    "@types/nprogress": "0.2.0",
    "@types/numeral": "2.0.2",
    "@types/lodash.debounce": "4.0.7",
    "@types/lodash.throttle": "4.1.7",
    "@types/mapbox-gl": "^2.7.15",
    "@types/react-beautiful-dnd": "13.1.4",
    "@types/react-draft-wysiwyg": "1.13.4",
    "@types/react-slick": "0.23.10",
    "@types/react-syntax-highlighter": "15.5.7",
    "eslint": "9.15.0",
    "eslint-config-next": "15.0.3",
    "eslint-config-prettier": "9.1.0",
    "prettier": "3.7.4",
    "@faker-js/faker": "^8.3.1",
    "msw": "^2.0.11",
    "jest-extended": "^4.0.2",
    "artillery": "^2.0.3",
    "audit-ci": "^6.6.1",
    "@playwright/test": "^1.40.0",
    "env-cmd": "^11.0.0",
    "turbo": "2.3.0",
    "rimraf": "^6.1.2"
  }
}
```

### 12.1.1 MUI Setup and Configuration

```typescript
// app/layout.tsx - Root layout with MUI theme provider
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { lightTheme, darkTheme } from '@/lib/theme/mui-theme';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={lightTheme}>
            <CssBaseline />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
```

### 12.1.2 MUI Integration with Next.js

```javascript
// next.config.js - MUI optimization
const nextConfig = {
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
    '@mui/material': {
      transform: '@mui/material/{{member}}',
    },
    '@mui/lab': {
      transform: '@mui/lab/{{member}}',
    },
  },
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
};

module.exports = nextConfig;
```

### 12.1.3 MUI Best Practices and Performance

```typescript
// hooks/use-theme.ts - Custom theme hook
import { useContext } from 'react';
import { useTheme as useMuiTheme } from '@mui/material/styles';
import { ThemeContext } from '@/contexts/theme-context';

export const useAppTheme = () => {
  const theme = useMuiTheme();
  const { mode, toggleTheme } = useContext(ThemeContext);

  return {
    theme,
    mode,
    toggleTheme,
    isDark: mode === 'dark',
    spacing: theme.spacing,
    breakpoints: theme.breakpoints,
    palette: theme.palette,
  };
};

// components/common/responsive-container.tsx - Responsive layout wrapper
import { Container, ContainerProps } from '@mui/material';
import { styled } from '@mui/material/styles';

const ResponsiveContainer = styled(Container)(({ theme }) => ({
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    paddingLeft: theme.spacing(3),
    paddingRight: theme.spacing(3),
  },
  [theme.breakpoints.up('md')]: {
    paddingLeft: theme.spacing(4),
    paddingRight: theme.spacing(4),
  },
}));

export default ResponsiveContainer;

// Example: Form component with MUI
import {
  TextField,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Box,
  Stack,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

interface UserFormProps {
  onSubmit: (data: CreateUserDto) => void;
  loading?: boolean;
}

export const UserForm: React.FC<UserFormProps> = ({ onSubmit, loading }) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserDto>({
    resolver: zodResolver(createUserSchema),
  });

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="First Name"
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              fullWidth
              required
            />
          )}
        />

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Email"
              type="email"
              error={!!errors.email}
              helperText={errors.email?.message}
              fullWidth
              required
            />
          )}
        />

        <Controller
          name="role"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth error={!!errors.role}>
              <InputLabel>Role</InputLabel>
              <Select {...field} label="Role">
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="moderator">Moderator</MenuItem>
              </Select>
              {errors.role && (
                <FormHelperText>{errors.role.message}</FormHelperText>
              )}
            </FormControl>
          )}
        />

        <Controller
          name="isActive"
          control={control}
          render={({ field: { value, onChange } }) => (
            <FormControlLabel
              control={
                <Checkbox
                  checked={value}
                  onChange={(e) => onChange(e.target.checked)}
                />
              }
              label="Active User"
            />
          )}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading}
          fullWidth
        >
          {loading ? 'Creating...' : 'Create User'}
        </Button>
      </Stack>
    </Box>
  );
};
```

### 12.2 OWASP Dependency Check Integration

#### 12.2.1 OWASP ZAP Integration

```json
{
  "scripts": {
    "security:audit": "audit-ci --config audit-ci.json",
    "security:deps": "npm audit --audit-level moderate",
    "security:owasp": "dependency-check --project 'Augment Frontend' --scan ./package-lock.json --format JSON --out reports/dependency-check-report.json",
    "security:all": "npm run security:deps && npm run security:audit && npm run security:owasp"
  }
}
```

#### 12.2.2 Audit Configuration

```json
// audit-ci.json
{
  "moderate": true,
  "allowlist": [],
  "report-type": "summary",
  "output-format": "json",
  "pass-enoaudit": false,
  "show-found": true,
  "show-not-found": false
}
```

### 12.3 Vulnerability Management via Audit.JS

#### 12.3.1 Automated Security Scanning

```javascript
// scripts/security-audit.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class SecurityAuditor {
  constructor() {
    this.reportsDir = path.join(__dirname, '../reports');
    this.ensureReportsDir();
  }

  ensureReportsDir() {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  runNpmAudit() {
    console.log('Running npm audit...');
    try {
      const result = execSync('npm audit --json', { encoding: 'utf-8' });
      const auditData = JSON.parse(result);

      fs.writeFileSync(path.join(this.reportsDir, 'npm-audit.json'), JSON.stringify(auditData, null, 2));

      return auditData;
    } catch (error) {
      console.error('npm audit failed:', error.message);
      return null;
    }
  }

  runYarnAudit() {
    console.log('Running yarn audit...');
    try {
      const result = execSync('yarn audit --json', { encoding: 'utf-8' });
      const auditLines = result.trim().split('\n');
      const auditData = auditLines.map(line => JSON.parse(line));

      fs.writeFileSync(path.join(this.reportsDir, 'yarn-audit.json'), JSON.stringify(auditData, null, 2));

      return auditData;
    } catch (error) {
      console.error('yarn audit failed:', error.message);
      return null;
    }
  }

  checkOutdatedPackages() {
    console.log('Checking for outdated packages...');
    try {
      const result = execSync('npm outdated --json', { encoding: 'utf-8' });
      const outdatedData = JSON.parse(result);

      fs.writeFileSync(path.join(this.reportsDir, 'outdated-packages.json'), JSON.stringify(outdatedData, null, 2));

      return outdatedData;
    } catch (error) {
      // npm outdated returns non-zero exit code when packages are outdated
      if (error.stdout) {
        const outdatedData = JSON.parse(error.stdout);
        fs.writeFileSync(path.join(this.reportsDir, 'outdated-packages.json'), JSON.stringify(outdatedData, null, 2));
        return outdatedData;
      }
      return null;
    }
  }

  generateSecurityReport() {
    const npmAudit = this.runNpmAudit();
    const outdated = this.checkOutdatedPackages();

    const report = {
      timestamp: new Date().toISOString(),
      npmAudit: npmAudit || { vulnerabilities: {} },
      outdatedPackages: outdated || {},
      summary: {
        totalVulnerabilities: npmAudit?.metadata?.vulnerabilities?.total || 0,
        criticalVulnerabilities: npmAudit?.metadata?.vulnerabilities?.critical || 0,
        highVulnerabilities: npmAudit?.metadata?.vulnerabilities?.high || 0,
        moderateVulnerabilities: npmAudit?.metadata?.vulnerabilities?.moderate || 0,
        lowVulnerabilities: npmAudit?.metadata?.vulnerabilities?.low || 0,
        outdatedPackagesCount: Object.keys(outdated || {}).length,
      },
    };

    fs.writeFileSync(path.join(this.reportsDir, 'security-report.json'), JSON.stringify(report, null, 2));

    console.log('Security report generated:', path.join(this.reportsDir, 'security-report.json'));

    // Fail CI if critical or high vulnerabilities found
    if (report.summary.criticalVulnerabilities > 0 || report.summary.highVulnerabilities > 0) {
      console.error('❌ Critical or high severity vulnerabilities found!');
      process.exit(1);
    } else {
      console.log('✅ No critical or high severity vulnerabilities found.');
    }

    return report;
  }
}

if (require.main === module) {
  const auditor = new SecurityAuditor();
  auditor.generateSecurityReport();
}

module.exports = SecurityAuditor;
```

### 12.4 Privacy & Data Protection for GDPR Compliance

#### 12.4.1 GDPR Compliance Implementation

```typescript
// lib/privacy/gdpr-manager.ts
import { cookieManager } from '@/lib/cookies/cookie-manager';

interface PersonalDataRequest {
  userId: string;
  requestType: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction';
  requestDate: Date;
  status: 'pending' | 'processing' | 'completed' | 'rejected';
  requestId: string;
}

interface DataProcessingPurpose {
  purpose: string;
  legalBasis: 'consent' | 'contract' | 'legal_obligation' | 'vital_interests' | 'public_task' | 'legitimate_interests';
  dataTypes: string[];
  retentionPeriod: string;
  thirdParties?: string[];
}

class GDPRManager {
  private static instance: GDPRManager;
  private consentData: Map<string, any> = new Map();

  static getInstance(): GDPRManager {
    if (!GDPRManager.instance) {
      GDPRManager.instance = new GDPRManager();
    }
    return GDPRManager.instance;
  }

  getDataProcessingPurposes(): DataProcessingPurpose[] {
    return [
      {
        purpose: 'User Authentication',
        legalBasis: 'contract',
        dataTypes: ['email', 'password_hash', 'session_data'],
        retentionPeriod: '2 years after account closure',
      },
      {
        purpose: 'Analytics and Performance Monitoring',
        legalBasis: 'consent',
        dataTypes: ['usage_patterns', 'device_information', 'performance_metrics'],
        retentionPeriod: '26 months',
        thirdParties: ['PostHog'],
      },
      {
        purpose: 'Customer Support',
        legalBasis: 'legitimate_interests',
        dataTypes: ['support_tickets', 'communication_history'],
        retentionPeriod: '3 years',
      },
      {
        purpose: 'Legal Compliance',
        legalBasis: 'legal_obligation',
        dataTypes: ['audit_logs', 'security_events'],
        retentionPeriod: '7 years',
      },
    ];
  }

  recordConsent(userId: string, consentType: string, granted: boolean, metadata?: any) {
    const consentRecord = {
      userId,
      consentType,
      granted,
      timestamp: new Date().toISOString(),
      ipAddress: this.getClientIP(),
      userAgent: navigator.userAgent,
      metadata,
    };

    this.consentData.set(`${userId}_${consentType}`, consentRecord);
    this.saveConsentToStorage(consentRecord);
    this.sendConsentToBackend(consentRecord);
  }

  private getClientIP(): string {
    return 'unknown'; // Populated by backend middleware
  }

  private saveConsentToStorage(consentRecord: any) {
    const existingConsents = JSON.parse(localStorage.getItem('gdpr-consents') || '[]');
    existingConsents.push(consentRecord);
    localStorage.setItem('gdpr-consents', JSON.stringify(existingConsents));
  }

  private async sendConsentToBackend(consentRecord: any) {
    try {
      await fetch('/api/privacy/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consentRecord),
      });
    } catch (error) {
      console.error('Failed to send consent to backend:', error);
    }
  }
}

export const gdprManager = GDPRManager.getInstance();
```

### 12.5 GitHub Application Review Restrictions

#### 12.5.1 GitHub Branch Protection Rules

```yaml
# .github/branch-protection.yml
protection_rules:
  main:
    required_status_checks:
      strict: true
      contexts:
        - 'security-scan'
        - 'code-quality'
        - 'accessibility-check'
    enforce_admins: true
    required_pull_request_reviews:
      required_approving_review_count: 2
      dismiss_stale_reviews: true
      require_code_owner_reviews: true
    restrictions:
      teams: ['frontend-team', 'security-team']
```

#### 12.5.2 GitHub Actions Security Workflow

```yaml
# .github/workflows/security-review.yml
name: Security Review

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  security-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Run security audit
        run: npm run security:audit
      - name: Check for secrets
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: main
          head: HEAD
```

### 12.6 Content Security Policy Implementation

#### 12.6.1 Enhanced CSP Configuration

```typescript
// lib/security/csp.ts
export const cspDirectives = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-eval'", // Required for PostHog
    'https://app.posthog.com',
  ],
  'style-src': [
    "'self'",
    "'unsafe-inline'", // Required for CSS-in-JS
    'https://fonts.googleapis.com',
  ],
  'img-src': ["'self'", 'data:', 'https:', 'blob:'],
  'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
  'connect-src': ["'self'", process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', 'https://app.posthog.com'],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
};

export const generateCSPString = (): string => {
  return Object.entries(cspDirectives)
    .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
    .join('; ');
};
```

### 12.7 Browser Support Matrix

| Browser          | Minimum Version | Market Share |
| ---------------- | --------------- | ------------ |
| Chrome           | 90              | 65%          |
| Safari           | 14              | 19%          |
| Firefox          | 88              | 3%           |
| Edge             | 90              | 4%           |
| Samsung Internet | 16              | 2.5%         |

### 12.3 Performance Budget

| Metric      | Budget | Warning | Error |
| ----------- | ------ | ------- | ----- |
| Bundle Size | 500KB  | 450KB   | 500KB |
| Initial JS  | 200KB  | 180KB   | 200KB |
| FCP         | 1.5s   | 1.3s    | 1.5s  |
| LCP         | 2.5s   | 2.2s    | 2.5s  |
| TTI         | 3.0s   | 2.7s    | 3.0s  |
| CLS         | 0.1    | 0.08    | 0.1   |

---

**Document Control**

- **Author**: Frontend Architecture Team
- **Reviewers**: Technical Lead, Security Team, UX Team
