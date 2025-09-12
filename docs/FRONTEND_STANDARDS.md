# Frontend Standards

**Version**: 1.0  
**Last Updated**: September 2025  
**Status**: Active

## Purpose

This document establishes comprehensive frontend development standards for the Augment UI (Next.js) application to ensure consistency, maintainability, and best practices across all components and pages.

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
- **Next.js 15** - React framework with App Router
- **React 18** - UI library with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript
- **Material-UI (MUI)** - Component library
- **React Hook Form** - Form management
- **TanStack Query** - Server state management
- **Zustand** - Client state management

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Jest** - Unit testing
- **React Testing Library** - Component testing
- **Storybook** - Component development

---

## Project Structure

### Directory Structure
```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Route groups
│   ├── dashboard/
│   └── globals.css
├── components/            # Reusable components
│   ├── ui/               # Basic UI components
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                  # Utility libraries
│   ├── api/              # API client and services
│   ├── hooks/            # Custom React hooks
│   ├── stores/           # Zustand stores
│   ├── utils/            # Utility functions
│   └── types/            # TypeScript type definitions
├── providers/            # React context providers
└── styles/              # Global styles and themes
```

### File Naming Conventions
- **Components**: PascalCase - `LoginForm.tsx`
- **Pages**: kebab-case - `login-page.tsx`
- **Hooks**: camelCase with `use` prefix - `useAuth.ts`
- **Utilities**: camelCase - `formatDate.ts`
- **Types**: PascalCase - `AuthTypes.ts`
- **Constants**: UPPER_SNAKE_CASE - `API_ENDPOINTS.ts`

---

## Component Standards

### Component Structure
```typescript
// LoginForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { Button, TextField, Box } from '@mui/material';
import { useAuth } from '@/lib/hooks/use-auth';
import type { LoginCredentials } from '@/lib/types/auth';

interface LoginFormProps {
  onSuccess?: () => void;
  variant?: 'default' | 'compact';
}

export function LoginForm({ onSuccess, variant = 'default' }: LoginFormProps) {
  const { login, isLoading } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginCredentials>();

  const onSubmit = async (data: LoginCredentials) => {
    try {
      await login(data);
      onSuccess?.();
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <TextField
        {...register('email', { required: 'Email is required' })}
        label="Email"
        type="email"
        error={!!errors.email}
        helperText={errors.email?.message}
        fullWidth
        margin="normal"
      />
      <TextField
        {...register('password', { required: 'Password is required' })}
        label="Password"
        type="password"
        error={!!errors.password}
        helperText={errors.password?.message}
        fullWidth
        margin="normal"
      />
      <Button
        type="submit"
        variant="contained"
        fullWidth
        loading={isLoading}
        sx={{ mt: 2 }}
      >
        Login
      </Button>
    </Box>
  );
}
```

### Component Guidelines
1. **Single Responsibility**: Each component should have one clear purpose
2. **Props Interface**: Always define TypeScript interfaces for props
3. **Default Props**: Use default parameters instead of defaultProps
4. **Error Boundaries**: Implement error boundaries for critical components
5. **Loading States**: Always handle loading and error states
6. **Accessibility**: Include ARIA labels and semantic HTML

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
```typescript
// src/lib/stores/auth-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) =>
        set({ user, token, isAuthenticated: true }),
      clearAuth: () =>
        set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
```

### Custom Hooks
```typescript
// src/lib/hooks/use-auth.ts
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authService } from '@/lib/api/auth';

export function useAuth() {
  const { user, token, isAuthenticated, setAuth, clearAuth } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      setAuth(response.user, response.accessToken);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clearAuth();
    },
  });

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
  };
}
```

---

## TypeScript Standards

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
```typescript
// src/lib/api/client.ts
import axios, { AxiosInstance } from 'axios';

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    timeout: 30000,
  });

  // Request interceptor
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Response interceptor
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        // Handle token refresh or redirect to login
        window.location.href = '/auth/login';
      }
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();
```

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
    const { data } = await apiClient.get<ClientListResponse>(`/auth/get-client-list?email=${email}`);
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
```typescript
// React.memo for component memoization
export const UserCard = React.memo(({ user }: { user: User }) => (
  <Card>
    <CardContent>
      <Typography variant="h6">{user.name}</Typography>
      <Typography color="textSecondary">{user.email}</Typography>
    </CardContent>
  </Card>
));

// useMemo for expensive calculations
const ExpensiveComponent = ({ data }: { data: DataItem[] }) => {
  const processedData = useMemo(() => {
    return data.filter(item => item.isActive).sort((a, b) => a.name.localeCompare(b.name));
  }, [data]);

  return <DataList data={processedData} />;
};

// useCallback for event handlers
const FormComponent = () => {
  const [value, setValue] = useState('');

  const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  }, []);

  return <TextField value={value} onChange={handleChange} />;
};
```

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

### ARIA Labels and Semantic HTML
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
```typescript
// Sanitize user input
import DOMPurify from 'dompurify';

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

// Validate inputs
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
```

### Environment Variables
```typescript
// next.config.js - Define allowed public variables
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_APP_ENV: process.env.NODE_ENV,
  },
  // Private variables (server-side only)
  serverRuntimeConfig: {
    JWT_SECRET: process.env.JWT_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
  },
};
```

### Content Security Policy
```typescript
// next.config.js
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline';
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com;
      img-src 'self' data: https:;
      connect-src 'self' ${process.env.NEXT_PUBLIC_API_URL};
    `.replace(/\s{2,}/g, ' ').trim()
  }
];
```

---

## Code Quality

### ESLint Configuration
```json
{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended",
    "prettier"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "off",
    "react-hooks/exhaustive-deps": "warn",
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

### Prettier Configuration
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

### Git Hooks
```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

---

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Material-UI Documentation](https://mui.com)
- [Web Content Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro)