# Frontend Standards

**Version**: 2.0  
**Last Updated**: January 2025  
**Status**: Active (Reflects Current Implementation)

## Purpose

This document establishes comprehensive frontend development standards for the Augment UI (Next.js) application to ensure consistency, maintainability, and best
practices across all components and pages.

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Component Standards](#component-standards)
4. [Styling Standards](#styling-standards)
5. [State Management](#state-management)
6. [TypeScript Standards](#typescript-standards)
7. [API Integration](#api-integration)
8. [Testing Standards](#testing-standards)
9. [Performance Standards](#performance-standards)
10. [Accessibility Standards](#accessibility-standards)
11. [Security Standards](#security-standards)
12. [Code Quality](#code-quality)

---

## Technology Stack

### Core Technologies

- **Next.js 16.0.7** - React framework with App Router
- **React 19.2.3** - UI library with hooks and concurrent features
- **TypeScript 5.9.3** - Type-safe JavaScript (strict mode currently disabled for gradual migration)
- **Material-UI (MUI) v5.15.0** - Component library with MUI X Premium
- **React Hook Form v7.62.0** - Form management
- **TanStack Query v5.89.0** - Server state management
- **Zustand v5.0.9** - Client state management
- **SignalR (@microsoft/signalr v9.0.6)** - Real-time WebSocket communication

### Development Tools

- **ESLint 9.15.0** - Code linting
- **Prettier 3.7.4** - Code formatting
- **Jest** - Unit testing with jest-extended
- **React Testing Library** - Component testing
- **Playwright v1.40.0** - End-to-end testing
- **MSW v2.0.11** - API mocking for tests
- **@faker-js/faker v8.3.1** - Test data generation

---

## Project Structure

### Directory Structure

```
src/
├── app/                    # Next.js 16 App Router pages
│   ├── auth/              # Authentication pages
│   ├── dashboard/        # Dashboard pages
│   ├── tickets/           # Ticket module
│   ├── errors/            # Error pages (401, 404, 500)
│   ├── api/               # API route handlers
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components
│   ├── forms/            # Form components
│   ├── guards/           # Route guards
│   ├── settings/         # Settings components
│   └── [component files]  # Individual components
├── custom-components/     # Custom business components
│   ├── custom-datagridpro/
│   ├── custom-dialog/
│   └── [other custom components]
├── layouts/               # Layout components
│   ├── root/
│   ├── dashboard/
│   ├── auth/
│   └── [other layouts]
├── lib/                   # Core utilities and configurations
│   ├── api/              # API client and services
│   ├── hooks/            # Custom React hooks
│   ├── services/         # Service layer (WebSocket, token refresh, etc.)
│   ├── stores/           # Zustand stores
│   ├── utils/            # Utility functions
│   ├── theme/            # Theme configuration
│   └── config/           # Configuration files
├── providers/            # React context providers
│   ├── auth/
│   ├── query-provider.tsx
│   ├── theme-provider.tsx
│   └── [other providers]
├── sections/             # Feature sections
├── guards/               # Route guards
├── locales/              # Internationalization
├── theme/                # Theme files
└── types/                # TypeScript type definitions
```

### File Naming Conventions

**Current Implementation** (as of January 2025):

- **Components**: kebab-case - `error-boundary.tsx`, `cookie-settings-modal.tsx`, `file-icon.tsx`
  - ⚠️ **Note**: Standard recommends PascalCase (`ErrorBoundary.tsx`), but current codebase uses kebab-case
  - Some components do use PascalCase (e.g., `RecaptchaEnterprise`)
- **Pages**: Next.js convention - `page.tsx` (App Router)
- **Hooks**: kebab-case with `use` prefix - `use-auth.ts`, `use-debounce.ts`, `use-analytics.ts`
- **Utilities**: kebab-case - `http-client.ts`, `rate-limiter.ts`, `axios-error-handler.ts`
- **Types**: PascalCase or kebab-case - Mixed usage
- **Constants**: UPPER_SNAKE_CASE - `API_ENDPOINTS.ts`
- **Services**: kebab-case - `websocket-service.ts`, `unified-token-refresh-manager.ts`

**Recommended Standard** (for future consistency):

- **Components**: PascalCase - `LoginForm.tsx`, `ErrorBoundary.tsx`
- **Hooks**: kebab-case with `use` prefix - `use-auth.ts` ✅ (current)
- **Utilities**: kebab-case - `format-date.ts` ✅ (current)
- **Types**: PascalCase - `AuthTypes.ts`

---

## Component Standards

### Component Structure

**Current Implementation Patterns**:

```typescript
// error-boundary.tsx (Class Component Pattern)
'use client';

import { Component, ReactNode } from 'react';
import { Box, Button, Typography, Stack } from '@mui/material';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error);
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

```typescript
// cookie-settings-modal.tsx (Function Component Pattern)
'use client';

import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

interface CookieSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const CookieSettingsModal: React.FC<CookieSettingsModalProps> = ({ open, onClose }) => {
  // Component implementation
  return (
    <Dialog open={open} onClose={onClose}>
      {/* Dialog content */}
    </Dialog>
  );
};
```

```typescript
// file-icon.tsx (Function Component with forwardRef Pattern)
import { FC, forwardRef } from 'react';

interface FileIconProps {
  fileName: string;
  size?: number;
}

export const FileIcon: FC<FileIconProps> = props => {
  // Component implementation
  return <IconComponent {...props} />;
};
```

**Component Patterns Used**:

- ✅ Function components (most common)
- ✅ Class components (for Error Boundaries)
- ✅ forwardRef for ref forwarding
- ✅ React.FC type annotation
- ✅ Direct function exports

### Component Guidelines

1. **Single Responsibility**: Each component should have one clear purpose ✅
2. **Props Interface**: Always define TypeScript interfaces for props ✅
3. **Default Props**: Use default parameters instead of defaultProps ✅
4. **Error Boundaries**: Implement error boundaries for critical components ✅ (ErrorBoundary component exists)
5. **Loading States**: Always handle loading and error states ⚠️ (Inconsistent - needs improvement)
6. **Accessibility**: Include ARIA labels and semantic HTML ⚠️ (Limited implementation - needs improvement)
7. **Client Components**: Use `'use client'` directive for client-side components ✅
8. **Memoization**: Use React.memo, useMemo, useCallback where appropriate ⚠️ (Inconsistent - needs improvement)

### Component Types

```typescript
// Base component with minimal props
interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  'data-testid'?: string;
}

// Form component with validation
interface FormComponentProps extends BaseComponentProps {
  onSubmit: (data: FormData) => void;
  initialValues?: Partial<FormData>;
  validationRules?: ValidationRules;
}

// List component with data management
interface ListComponentProps<T> extends BaseComponentProps {
  data: T[];
  loading?: boolean;
  error?: Error | null;
  onItemSelect?: (item: T) => void;
  renderItem?: (item: T) => React.ReactNode;
}
```

---

## Styling Standards

### Material-UI Theme

```typescript
// src/lib/theme/theme.ts
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
  },
});
```

### Styling Approaches

1. **Material-UI `sx` prop** - For component-specific styles
2. **Theme-based styling** - For consistent design system
3. **CSS Modules** - For complex component styles
4. **Global CSS** - For application-wide styles

### Responsive Design

```typescript
// Responsive breakpoints
const ResponsiveComponent = () => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      gap: { xs: 2, md: 4 },
      p: { xs: 2, sm: 3, md: 4 },
    }}
  >
    <Card sx={{ flex: 1, minWidth: { xs: '100%', md: '300px' } }}>
      Content
    </Card>
  </Box>
);
```

---

## State Management

### Zustand Store Structure

**Actual Implementation**:

```typescript
// src/lib/stores/auth-store.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { unifiedTokenRefreshManager } from 'src/lib/services/unified-token-refresh-manager';
import { refreshTokenCookieService } from 'src/lib/services/refresh-token-cookie-service';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string;
  tenantName: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  isSystemAdmin?: boolean;
  profilePicture?: string;
  uiMode?: string;
  preferences?: {
    theme: 'light' | 'dark';
    notifications: boolean;
    language: string;
  };
}

interface AuthStore {
  // State
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionExpiry: Date | null;
  expiresAt?: Date | string;
  passwordExpiringSoon: boolean;
  daysUntilPasswordExpiry: number | null;

  // Actions
  setAuth: (session: AuthSession) => Promise<void>;
  clearAuth: () => Promise<void>;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  updateUserPreferences: (preferences: Partial<User['preferences']>) => void;
  getRefreshToken: () => Promise<string | null>;

  // Computed
  isTokenExpired: () => boolean;
  shouldRefreshToken: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        sessionExpiry: null,
        expiresAt: null,
        passwordExpiringSoon: false,
        daysUntilPasswordExpiry: null,

        // Actions
        setAuth: async session => {
          // Store refresh token in httpOnly cookie
          if (session.refreshToken) {
            await refreshTokenCookieService.setRefreshToken(session.refreshToken);
          }

          set({
            user: session.user,
            token: session.token,
            isAuthenticated: true,
            sessionExpiry: session.expiresAt,
            expiresAt: session.expiresAt,
          });

          // Start token refresh service
          unifiedTokenRefreshManager.start();
        },

        clearAuth: async () => {
          // Clear refresh token cookie
          await refreshTokenCookieService.clearRefreshToken();

          // Stop token refresh service
          unifiedTokenRefreshManager.stop();

          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            sessionExpiry: null,
            expiresAt: null,
          });
        },

        getRefreshToken: async () => {
          return await refreshTokenCookieService.getRefreshToken();
        },

        // Additional actions...
      }),
      {
        name: 'auth-storage',
        partialize: state => ({
          user: state.user,
          token: state.token,
          isAuthenticated: state.isAuthenticated,
          sessionExpiry: state.sessionExpiry,
          expiresAt: state.expiresAt,
        }),
      }
    ),
    { name: 'AuthStore' }
  )
);
```

**Key Features**:

- ✅ DevTools integration for debugging
- ✅ Persist middleware for localStorage
- ✅ Integration with token refresh service
- ✅ HttpOnly cookie management for refresh tokens
- ✅ Computed properties for token expiration checks

### Custom Hooks

**Actual Implementation Pattern**:

```typescript
// src/lib/hooks/use-auth.ts
import { useContext } from 'react';
import type { AuthContextType as JwtAuthContextType } from 'src/providers/auth/jwt';
import { AuthContext } from 'src/providers/auth/jwt';

type AuthContextType = JwtAuthContextType;

export const useAuth = <T = AuthContextType>() => useContext(AuthContext) as T;
```

**Other Hook Examples**:

```typescript
// src/lib/hooks/use-debounce.ts
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

```typescript
// src/lib/hooks/use-analytics.ts
import { useEffect } from 'react';
import { analytics } from '@/lib/analytics/posthog-client';

export function useAnalytics() {
  useEffect(() => {
    analytics.init();
  }, []);

  return {
    trackEvent: analytics.trackEvent,
    trackPageView: analytics.trackPageView,
    identify: analytics.identify,
  };
}
```

**Hook Naming Convention**: ✅ All hooks follow `use-*.ts` kebab-case pattern

---

## TypeScript Standards

**Current Configuration**:

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": false, // ⚠️ Currently disabled for gradual migration
    "noImplicitAny": false,
    "noImplicitReturns": false,
    "noFallthroughCasesInSwitch": false,
    "noUncheckedIndexedAccess": false,
    "target": "es6",
    "module": "esnext",
    "moduleResolution": "node",
    "jsx": "react-jsx",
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

**Note**: TypeScript strict mode is currently disabled to allow gradual migration. Future work should enable strict mode incrementally for better type safety.

### Type Definitions

```typescript
// src/lib/types/auth.ts
export interface LoginCredentials {
  email: string;
  password: string;
  tenantId?: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface ClientInfo {
  tenantId: string;
  tenantName: string;
  isSSO: boolean;
  isTwoFactorEnabled: boolean;
}

// Generic API response type
export interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
  errors?: ApiError[];
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
```

### Component Props Types

```typescript
// Extending HTML attributes
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
}

// Generic component props
interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyMessage?: string;
}

// Form validation types
interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'select';
  required?: boolean;
  validation?: ValidationRule[];
}
```

---

## API Integration

### API Client Setup

**Actual Implementation**:

```typescript
// src/lib/api/client.ts
import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { RateLimiter, defaultRateLimiter } from '@/lib/utils/rateLimiter';
import { unifiedTokenRefreshManager } from '@/lib/services/unified-token-refresh-manager';
import { useAuthStore } from '@/lib/stores/auth-store';

// Extend AxiosRequestConfig to include rate limiting options
declare module 'axios' {
  interface AxiosRequestConfig {
    rateLimit?: boolean;
    rateLimiter?: RateLimiter;
  }
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
  errors?: ApiError[];
}

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    async config => {
      // Add auth token from auth store
      const authStore = useAuthStore.getState();
      if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`;
      }

      // Add tenant header
      const tenantId = getTenantId();
      if (tenantId) {
        config.headers['X-Tenant-Id'] = tenantId;
      }

      // Add correlation ID
      config.headers['X-Correlation-ID'] = generateCorrelationId();

      // Handle rate limiting
      const shouldRateLimit = config.rateLimit !== false;
      if (shouldRateLimit) {
        const rateLimiter = config.rateLimiter || defaultRateLimiter;
        await rateLimiter.checkRateLimit(config);
      }

      return config;
    },
    error => Promise.reject(error)
  );

  // Response interceptor
  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        // Use unified token refresh manager
        if (error.config) {
          return unifiedTokenRefreshManager.refreshTokenForRequest(error.config);
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();

// Generic API methods with rate limiting support
export const api = {
  get: <T>(url: string, params?: Record<string, unknown>, options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }): Promise<T> =>
    apiClient.get<ApiResponse<T>>(url, { params, rateLimit: options?.rateLimit, rateLimiter: options?.rateLimiter }).then(res => res.data.data),

  post: <T>(url: string, data?: unknown, options?: { rateLimit?: boolean; rateLimiter?: RateLimiter }): Promise<T> =>
    apiClient.post<ApiResponse<T>>(url, data, { rateLimit: options?.rateLimit, rateLimiter: options?.rateLimiter }).then(res => res.data.data),

  // ... other methods
};
```

**Key Features**:

- ✅ Rate limiting with token bucket algorithm
- ✅ Unified token refresh management
- ✅ Correlation ID for request tracking
- ✅ Tenant ID header support
- ✅ Automatic token injection from auth store
- ✅ Request/response interceptors

### Service Layer

```typescript
// src/lib/api/auth.ts
import { apiClient } from './client';
import type { LoginCredentials, AuthResponse, ClientListResponse } from '@/lib/types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  async getClientList(email: string): Promise<ClientListResponse> {
    const { data } = await apiClient.get<ClientListResponse>(`/auth/clients?email=${email}`);
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async refreshToken(refreshToken: string): Promise<{ token: string }> {
    const { data } = await apiClient.post<{ token: string }>('/auth/refresh', { refreshToken });
    return data;
  },
};
```

### TanStack Query Integration

```typescript
// src/lib/hooks/use-user-profile.ts
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/lib/api/user';

export function useUserProfile(userId: string) {
  return useQuery({
    queryKey: ['user', 'profile', userId],
    queryFn: () => userService.getProfile(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
}
```

---

## Testing Standards

### Component Testing

```typescript
// src/components/__tests__/LoginForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginForm } from '../LoginForm';
import { authService } from '@/lib/api/auth';

jest.mock('@/lib/api/auth');

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

describe('LoginForm', () => {
  it('should submit form with valid credentials', async () => {
    const mockLogin = jest.spyOn(authService, 'login').mockResolvedValue({
      user: { id: '1', email: 'test@example.com', name: 'Test User', tenantId: 'tenant1' },
      accessToken: 'token',
      refreshToken: 'refresh',
      expiresAt: '2025-01-01T00:00:00Z',
    });

    const queryClient = createTestQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <LoginForm />
      </QueryClientProvider>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'password123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });

  it('should display validation errors', async () => {
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <LoginForm />
      </QueryClientProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });
  });
});
```

### Hook Testing

```typescript
// src/lib/hooks/__tests__/use-auth.test.ts
import { renderHook, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from '../use-auth';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useAuth', () => {
  it('should handle login flow', async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isAuthenticated).toBe(false);

    act(() => {
      result.current.login({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    expect(result.current.isLoggingIn).toBe(true);
  });
});
```

---

## Performance Standards

### Real-Time Communication

**SignalR WebSocket Implementation**:

```typescript
// src/lib/services/websocket-service.ts
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

class WebSocketService {
  private connection: HubConnection | null = null;
  private isConnected = false;

  async connect(accessToken: string): Promise<void> {
    const hubUrl = process.env.NEXT_PUBLIC_WS_URL;

    this.connection = new HubConnectionBuilder()
      .withUrl(`${hubUrl}/hubs/notifications`, {
        accessTokenFactory: () => accessToken,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    await this.connection.start();
    this.isConnected = true;
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.isConnected = false;
    }
  }
}

export const webSocketService = new WebSocketService();
```

### Code Splitting

```typescript
// Dynamic imports for route-based splitting
import dynamic from 'next/dynamic';

const Dashboard = dynamic(() => import('./Dashboard'), {
  loading: () => <DashboardSkeleton />,
  ssr: false,
});

// Component-based splitting
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <CircularProgress />,
});
```

### Memoization

**Actual Implementation Examples**:

```typescript
// React.memo for component memoization (used in actual codebase)
import { memo } from 'react';

const DynamicGraphs = React.memo(({ visualData, dashboardId }: DynamicGraphsProps) => {
  // Component implementation
  return <GraphsComponent data={visualData} />;
});

// Optimized TextField with memo and useCallback
const OptimizedTextField = memo(({
  initialValue,
  onValueChange,
  rowId,
  api
}: OptimizedTextFieldProps) => {
  const [localValue, setLocalValue] = useState(initialValue);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);

    // Debounced parent sync
    debounceTimerRef.current = setTimeout(() => {
      onValueChange(rowId, newValue, api);
    }, 150);
  }, [rowId, api, onValueChange]);

  return <TextField value={localValue} onChange={handleChange} />;
});

// useMemo for expensive calculations
const ExpensiveComponent = ({ data }: { data: DataItem[] }) => {
  const processedData = useMemo(() => {
    return data.filter(item => item.isActive).sort((a, b) => a.name.localeCompare(b.name));
  }, [data]);

  return <DataList data={processedData} />;
};
```

**Note**: Memoization is used in some components but not consistently across the codebase. Consider applying React.memo, useMemo, and useCallback more broadly
for performance optimization.

### Image Optimization

```typescript
// Next.js Image component
import Image from 'next/image';

const OptimizedImage = () => (
  <Image
    src="/avatar.jpg"
    alt="User avatar"
    width={100}
    height={100}
    priority={false}
    placeholder="blur"
    blurDataURL="data:image/jpeg;base64,..."
  />
);
```

---

## Accessibility Standards

**Current Implementation Status**: ⚠️ **Limited Implementation**

Accessibility features are currently implemented in a few components (e.g., `cookie-consent.tsx`) but need to be expanded across the codebase.

### ARIA Labels and Semantic HTML

**Example from Actual Codebase**:

```typescript
// src/components/ui/cookie-consent.tsx
const CookieConsent = () => (
  <Dialog
    role="dialog"
    aria-labelledby="cookie-consent-title"
    aria-describedby="cookie-consent-message"
  >
    <DialogTitle id="cookie-consent-title">Cookie Preferences</DialogTitle>
    <DialogContent>
      <Typography id="cookie-consent-message">
        We use cookies to enhance your experience...
      </Typography>
    </DialogContent>
    <DialogActions>
      <Button
        aria-label="Accept cookies and close this notice"
        onClick={handleAccept}
      >
        Accept
      </Button>
    </DialogActions>
  </Dialog>
);
```

**Recommended Standard** (for future implementation):

```typescript
const AccessibleForm = () => (
  <form role="form" aria-label="User login form">
    <fieldset>
      <legend>Login Credentials</legend>

      <TextField
        id="email-input"
        label="Email Address"
        type="email"
        required
        aria-describedby="email-help"
        autoComplete="email"
      />
      <FormHelperText id="email-help">
        Enter your registered email address
      </FormHelperText>

      <Button
        type="submit"
        aria-label="Submit login form"
        aria-describedby="submit-help"
      >
        Login
      </Button>
    </fieldset>
  </form>
);
```

**Action Required**: Expand ARIA labels and semantic HTML usage across all components for WCAG 2.1 AA compliance.

### Keyboard Navigation

```typescript
const KeyboardAccessibleMenu = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedIndex(prev => (prev + 1) % menuItems.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSelectedIndex(prev => (prev - 1 + menuItems.length) % menuItems.length);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        handleSelectItem(selectedIndex);
        break;
    }
  };

  return (
    <MenuList role="menu" onKeyDown={handleKeyDown}>
      {menuItems.map((item, index) => (
        <MenuItem
          key={item.id}
          role="menuitem"
          tabIndex={index === selectedIndex ? 0 : -1}
          aria-selected={index === selectedIndex}
          onClick={() => handleSelectItem(index)}
        >
          {item.label}
        </MenuItem>
      ))}
    </MenuList>
  );
};
```

---

## Security Standards

### XSS Prevention

**Actual Implementation**:

```typescript
// Using isomorphic-dompurify (SSR-compatible)
import DOMPurify from 'isomorphic-dompurify';

const SafeHtmlContent = ({ content }: { content: string }) => (
  <div
    dangerouslySetInnerHTML={{
      __html: DOMPurify.sanitize(content, {
        ALLOWED_TAGS: ['p', 'strong', 'em', 'u'],
        ALLOWED_ATTR: [],
      }),
    }}
  />
);

// Input validation utilities exist in src/lib/utils/validation.ts
```

**Security Features Implemented**:

- ✅ DOMPurify for HTML sanitization (isomorphic-dompurify v2.6.0)
- ✅ Input validation utilities
- ✅ CSP headers in next.config.js
- ✅ Secure cookie handling
- ✅ Token refresh with httpOnly cookies

### Environment Variables

**Actual Implementation**:

```typescript
// next.config.js - Environment-aware configuration
const loadEnvironmentConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  const targetEnv = process.env.TARGET_ENV || env;

  if (targetEnv === 'qa' && env === 'production') {
    require('dotenv').config({ path: '.env.qa' });
  } else if (targetEnv === 'production' && env === 'production') {
    require('dotenv').config({ path: '.env.production' });
  }

  if (env !== 'production') {
    require('dotenv').config({ path: '.env.local' });
  }
};

loadEnvironmentConfig();

const nextConfig = {
  // Environment variables are accessed via process.env
  // NEXT_PUBLIC_* variables are exposed to the browser
  // Other variables are server-side only
};
```

**Environment Files**:

- `.env.local` - Local development overrides
- `.env.qa` - QA environment configuration
- `.env.production` - Production environment configuration

### Content Security Policy

**Actual Implementation**:

```typescript
// next.config.js - Environment-aware security headers
const getSecurityHeaders = () => {
  const env = process.env.NEXT_PUBLIC_ENV || 'development';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

  let connectSrc = `'self' ${apiUrl} ${wsUrl}`;

  if (env === 'qa') {
    connectSrc += ' https://*.augmentgroup.ai wss://*.augmentgroup.ai';
  } else if (env === 'production') {
    connectSrc += ' https://*.augmentgroup.ai wss://*.augmentgroup.ai';
  }

  return [
    {
      key: 'Content-Security-Policy',
      value: `
        default-src 'self';
        script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.googletagmanager.com;
        style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com;
        img-src 'self' data: https:;
        font-src 'self' data: https://fonts.gstatic.com;
        connect-src ${connectSrc};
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
};
```

---

## Code Quality

### ESLint Configuration

**Actual Configuration**:

```json
{
  "extends": ["next/core-web-vitals", "plugin:prettier/recommended"],
  "plugins": ["prettier"],
  "rules": {
    "prettier/prettier": "warn",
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

**Note**: Prettier integration is set to "warn" rather than "error" to allow builds to proceed.

### Prettier Configuration

**Actual Configuration**:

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

**Note**: printWidth is set to 160 (wider than typical 100) to accommodate longer lines in the codebase.

### Git Hooks

**Actual Configuration** (package.json):

```json
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml,yaml}": ["prettier --write"]
  },
  "scripts": {
    "precommit": "npm run security:check && npm run lint && npm run type-check",
    "prepush": "npm run security:check:full && npm run test && npm run build"
  }
}
```

**Note**: Husky hooks are configured via package.json scripts rather than separate husky configuration.

---

## Implementation Notes

### Areas Requiring Improvement

1. **Component Naming**: Current codebase uses kebab-case for components (e.g., `error-boundary.tsx`), but PascalCase is recommended for consistency with React
   conventions (e.g., `ErrorBoundary.tsx`)
2. **TypeScript Strict Mode**: Currently disabled (`strict: false`) - should be enabled gradually for better type safety
3. **Accessibility**: Limited ARIA usage - needs expansion across all components for WCAG 2.1 AA compliance
4. **Memoization**: Inconsistent application - should be applied more broadly (React.memo, useMemo, useCallback) for performance optimization
5. **Test Coverage**: Infrastructure exists (Jest, React Testing Library, Playwright) but test coverage needs improvement

### Areas of Excellence

1. **API Integration**: Comprehensive implementation with rate limiting, unified token refresh management, request queue, and error handling
2. **State Management**: Well-structured Zustand stores with persistence, devtools integration, and computed properties
3. **Security**: Strong security implementation with CSP headers, XSS prevention (DOMPurify), secure cookie handling, and httpOnly refresh tokens
4. **Real-time Communication**: SignalR WebSocket implementation for live updates with automatic reconnection
5. **Error Handling**: Error boundaries, centralized error handlers, and Next.js error pages
6. **HTTP Client**: Advanced HTTP client with timeout support, retry logic, and AbortController integration

### Migration Recommendations

1. **Component Naming**: Consider gradual migration from kebab-case to PascalCase for new components, with existing components migrated over time
2. **TypeScript**: Enable strict mode incrementally, starting with `strictNullChecks` and `noImplicitAny`
3. **Accessibility**: Add ARIA labels and semantic HTML to all interactive components
4. **Performance**: Audit components and apply memoization where appropriate

---

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Material-UI Documentation](https://mui.com)
- [Web Content Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro)
- [SignalR Documentation](https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [OWASP Dependency Check](https://owasp.org/www-project-dependency-check/)
