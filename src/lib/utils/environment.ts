/**
 * Environment Utility Functions
 *
 * Provides type-safe access to environment variables and environment-specific
 * configuration for the Augment-UI application.
 */

// Environment types
export type Environment = 'development' | 'qa' | 'production';

// Environment configuration interface
export interface EnvironmentConfig {
    env: Environment;
    isDevelopment: boolean;
    isQA: boolean;
    timeout: string;
    apiVersion: string;
    isProduction: boolean;
    apiUrl: string;
    wsUrl: string;
    appUrl: string;
    cdnUrl: string;
    debugMode: boolean;
    featureFlagsEnabled: boolean;
    enableDevTools: boolean;
}

/**
 * Get the current environment
 */
export function getEnvironment(): Environment {
    return (process.env.NEXT_PUBLIC_ENV as Environment) || 'development';
}

/**
 * Check if running in development mode
 */
export function isDevelopment(): boolean {
    return getEnvironment() === 'development';
}

/**
 * Check if running in QA mode
 */
export function isQA(): boolean {
    return getEnvironment() === 'qa';
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
    return getEnvironment() === 'production';
}

/**
 * Get environment-specific configuration
 */
export function getEnvironmentConfig(): EnvironmentConfig {
    const env = getEnvironment();

    return {
        env,
        isDevelopment: env === 'development',
        isQA: env === 'qa',
        apiVersion: 'v1',
        isProduction: env === 'production',
        apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
        wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000',
        appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        cdnUrl: process.env.NEXT_PUBLIC_CDN_URL || 'http://localhost:3000',
        debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
        timeout: process.env.API_TIMEOUT || '30000',
        featureFlagsEnabled: process.env.NEXT_PUBLIC_FEATURE_FLAGS_ENABLED === 'true',
        enableDevTools: process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === 'true',
    };
}

/**
 * Get environment-specific API endpoints
 */
export function getApiEndpoints() {
    const config = getEnvironmentConfig();

    return {
        baseUrl: config.apiUrl,
    };
}

/**
 * Get environment-specific WebSocket endpoints
 */
export function getWebSocketEndpoints() {
    const config = getEnvironmentConfig();

    return {
        baseUrl: config.wsUrl,
        notifications: `${config.wsUrl}/notifications`,
        realtime: `${config.wsUrl}/realtime`,
    };
}

/**
 * Get environment-specific feature flags
 */
export function getFeatureFlags() {
    const config = getEnvironmentConfig();

    if (!config.featureFlagsEnabled) {
        return {};
    }

    return {
        // Add feature flags here
        enableNewDashboard: process.env.NEXT_PUBLIC_FEATURE_NEW_DASHBOARD === 'true',
        enableBetaFeatures: process.env.NEXT_PUBLIC_FEATURE_BETA === 'true',
        enableAdvancedAnalytics: process.env.NEXT_PUBLIC_FEATURE_ADVANCED_ANALYTICS === 'true',
    };
}

/**
 * Get environment-specific logging configuration
 */
export function getLoggingConfig() {
    const config = getEnvironmentConfig();

    return {
        level: process.env.LOG_LEVEL || (config.isProduction ? 'error' : 'debug'),
        enableConsole: process.env.ENABLE_CONSOLE_LOGGING === 'true' || config.isDevelopment,
        enableFileLogging: config.isQA || config.isProduction,
        maxFiles: parseInt(process.env.MAX_LOG_FILES || '24', 10),
        maxFileSize: parseInt(process.env.MAX_LOG_FILE_SIZE || '52428800', 10),
    };
}

/**
 * Get environment-specific security configuration
 */
export function getSecurityConfig() {
    const config = getEnvironmentConfig();

    return {
        enableCSP: true,
        enableHSTS: config.isProduction,
        enableCORS: true,
        allowedOrigins: config.isProduction
            ? ['https://app.augmentgroup.ai']
            : config.isQA
                ? ['https://qa.augmentgroup.ai', 'http://localhost:3000']
                : ['http://localhost:3000', 'http://localhost:3002'],
    };
}

/**
 * Validate environment configuration
 */
export function validateEnvironment(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const config = getEnvironmentConfig();

    // Check required environment variables
    const requiredVars = [
        'NEXT_PUBLIC_API_URL',
        'NEXT_PUBLIC_APP_URL',
    ];

    requiredVars.forEach(varName => {
        if (!process.env[varName]) {
            errors.push(`Missing required environment variable: ${varName}`);
        }
    });

    // Validate URLs
    if (config.apiUrl && !config.apiUrl.match(/^https?:\/\//)) {
        errors.push('NEXT_PUBLIC_API_URL must be a valid HTTP/HTTPS URL');
    }

    if (config.wsUrl && !config.wsUrl.match(/^wss?:\/\//)) {
        errors.push('NEXT_PUBLIC_WS_URL must be a valid WS/WSS URL');
    }

    // Environment-specific validations
    if (config.isProduction) {
        if (config.debugMode) {
            errors.push('Debug mode should be disabled in production');
        }

        if (config.enableDevTools) {
            errors.push('Dev tools should be disabled in production');
        }
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
}

/**
 * Get environment-specific build configuration
 */
export function getBuildConfig() {
    const config = getEnvironmentConfig();

    return {
        analyze: process.env.ANALYZE === 'true',
        sourceMaps: config.isDevelopment || config.isQA,
        minify: config.isProduction,
        removeConsole: config.isProduction,
        optimizeImages: true,
        compress: true,
    };
}

/**
 * Environment-aware console logging
 */
export function envLog(level: 'log' | 'warn' | 'error', ...args: unknown[]) {
    const config = getEnvironmentConfig();

    if (config.isProduction && level === 'log') {
        return; // Don't log in production
    }

    if (config.debugMode || config.isDevelopment) {
        console[level](`[${config.env.toUpperCase()}]`, ...args);
    }
}

// Export convenience functions
export const env = {
    get: getEnvironment,
    isDev: isDevelopment,
    isQA,
    isProd: isProduction,
    config: getEnvironmentConfig,
    api: getApiEndpoints,
    ws: getWebSocketEndpoints,
    features: getFeatureFlags,
    logging: getLoggingConfig,
    security: getSecurityConfig,
    build: getBuildConfig,
    validate: validateEnvironment,
    log: envLog,
};

// Default export
export default env;

