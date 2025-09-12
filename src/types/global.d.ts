// Global type declarations
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Environment variables
declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    NEXT_PUBLIC_APP_NAME: string;
    NEXT_PUBLIC_VERSION: string;
    NEXT_PUBLIC_API_URL: string;
    NEXT_PUBLIC_WS_URL: string;
    NEXT_PUBLIC_CDN_URL?: string;
    NEXT_PUBLIC_POSTHOG_KEY?: string;
    NEXT_PUBLIC_POSTHOG_HOST?: string;
    NEXT_PUBLIC_FEATURE_FLAGS_ENABLED?: string;
    NEXTAUTH_URL: string;
    NEXTAUTH_SECRET: string;
    JWT_SECRET: string;
    JWT_EXPIRES_IN: string;
    REFRESH_TOKEN_EXPIRES_IN: string;
    API_TIMEOUT: string;
    RATE_LIMIT_WINDOW_MS: string;
    RATE_LIMIT_MAX_REQUESTS: string;
    CSRF_SECRET: string;
    LOG_LEVEL: string;
    LOG_SERVICE_HOST?: string;
    LOG_SERVICE_PORT?: string;
    DATABASE_URL?: string;
    ANALYZE?: string;
  }
}

export {};
