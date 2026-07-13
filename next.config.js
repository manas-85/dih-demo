/** @type {import('next').NextConfig} */

// Load environment-specific configuration
const loadEnvironmentConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  const targetEnv = process.env.TARGET_ENV || env;

  // Load environment-specific .env file
  if (targetEnv === 'qa' && env === 'production') {
    require('dotenv').config({ path: '.env.qa' });
  } else if (targetEnv === 'production' && env === 'production') {
    require('dotenv').config({ path: '.env.production' });
  }

  // In non-production (local/dev), allow .env.local overrides
  // This prevents local overrides from leaking into QA/production builds
  if (env !== 'production') {
    require('dotenv').config({ path: '.env.local' });
  }
};

// Load environment configuration
loadEnvironmentConfig();

// Initialize global error handler only when explicitly enabled (avoids dev uuid errors + log file watch loops)
const initializeLogging = () => {
  if (process.env.ENABLE_DEV_LOGGING !== 'true') {
    return;
  }

  try {
    if (process.env.NODE_ENV === 'development') {
      require('./log/server-init');
    } else {
      console.log('Global error handler initialized (production mode)');
    }
  } catch (error) {
    console.warn('Could not initialize logging system:', error.message);
  }
};

initializeLogging();

// Environment-aware security headers
const getSecurityHeaders = () => {
  const env = process.env.NEXT_PUBLIC_ENV || 'development';
  const isDevRuntime = process.env.NODE_ENV !== 'production';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

  // Base CSP for all environments (Google hosts required for reCAPTCHA Enterprise)
  let connectSrc = `'self' ${apiUrl} ${wsUrl} https://www.google.com https://www.gstatic.com`;

  // Add environment-specific domains
  if (env === 'qa') {
    connectSrc += ' https://*.augmentgroup.ai wss://*.augmentgroup.ai';
  } else if (env === 'production') {
    connectSrc += ' https://*.augmentgroup.ai wss://*.augmentgroup.ai';
  } else {
    // Development
    connectSrc += ' https://localhost:7064 http://localhost:8000 wss://*.augment.com https://*.augmentgroup.ai wss://*.augmentgroup.ai';
  }

  return [
    {
      key: 'Content-Security-Policy',
      // style-src 'unsafe-inline' is required for Emotion (MUI styling engine) runtime style injection
      // Next/React dev tooling also needs unsafe-eval for source maps and stack reconstruction.
      value: `
        default-src 'self';
        script-src 'self' 'unsafe-inline' ${isDevRuntime ? "'unsafe-eval'" : ''} https://*.googletagmanager.com https://www.google.com https://www.gstatic.com;
        script-src-elem 'self' 'unsafe-inline' https://*.googletagmanager.com https://www.google.com https://www.gstatic.com;
        style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com;
        img-src 'self' data: https:;
        font-src 'self' data: https://fonts.gstatic.com;
        connect-src ${connectSrc};
        frame-src 'self' https://www.google.com https://www.gstatic.com;
        object-src 'none';
        worker-src 'self' blob:;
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
    {
      key: 'Strict-Transport-Security',
      value: 'max-age=31536000; includeSubDomains',
    },
  ];
};

const securityHeaders = getSecurityHeaders();

const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

const nextConfig = {
  reactStrictMode: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  transpilePackages: ['ui'],
  output: isDemoMode ? undefined : 'standalone',
  // Exclude fstream from server external packages to suppress rimraf warning
  // (fstream is a deprecated transitive dependency of exceljs)
  serverExternalPackages: [],
  experimental: {
    turbopackFileSystemCacheForDev: true,
    // Optimize barrel file imports - transforms imports at build time
    // This prevents loading entire libraries when only using a few components
    // Impact: 15-70% faster dev boot, 28% faster builds, 40% faster cold starts
    // Reference: https://vercel.com/blog/how-we-optimized-package-imports-in-next-js
    optimizePackageImports: [
      // MUI packages (2,225+ modules each)
      '@mui/material',
      '@mui/icons-material',
      '@mui/x-data-grid',
      '@mui/x-data-grid-pro',
      '@mui/x-data-grid-premium',
      '@mui/x-date-pickers',
      '@mui/x-date-pickers-pro',
      '@mui/x-charts',
      '@mui/lab',
      // FontAwesome packages (1,500+ icons each)
      '@fortawesome/pro-light-svg-icons',
      '@fortawesome/pro-regular-svg-icons',
      '@fortawesome/pro-solid-svg-icons',
      '@fortawesome/free-solid-svg-icons',
      '@fortawesome/free-regular-svg-icons',
      '@fortawesome/free-brands-svg-icons',
      // Other common barrel file packages
      'lodash',
      'date-fns',
    ],
  },
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: false,
  },
  // Note: eslint config moved to next lint CLI options (Next.js 15+)
  // Use: next lint --ignore-during-builds
  // Image optimization configuration
  images: {
    // Enable modern formats for better compression
    formats: ['image/avif', 'image/webp'],
    // Allow remote images from these patterns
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
    // Device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // Image sizes for smaller images (thumbnails, icons)
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
  turbopack: {},
  webpack: (config, { isServer }) => {
    // Exclude test files from build
    config.module.rules.push({
      test: /\.(test|spec)\.(ts|tsx|js|jsx)$/,
      use: 'ignore-loader',
    });

    // Prevent hourly log rotation from triggering endless dev recompiles
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/node_modules/**', '**/log/**', '**/.git/**'],
    };

    return config;
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

// const nextConfig = {
//   reactStrictMode: true,
//   transpilePackages: ['ui'],
//   typescript: {
//     // !! WARN !!
//     // Dangerously allow production builds to successfully complete even if
//     // your project has type errors.
//     // !! WARN !!
//     ignoreBuildErrors: false,
//   },
//   eslint: {
//     // Warning: This allows production builds to successfully complete even if
//     // your project has ESLint errors.
//     ignoreDuringBuilds: true,
//   },
//   experimental: {
//     serverActions: {
//       allowedOrigins: (() => {
//         const env = process.env.NEXT_PUBLIC_ENV || 'development';
//         const baseOrigins = ['localhost:3000', 'localhost:3002'];
//
//         if (env === 'qa') {
//           return [...baseOrigins, 'qa.augmentgroup.ai'];
//         } else if (env === 'production') {
//           return [...baseOrigins, 'app.augmentgroup.ai'];
//         }
//
//         return baseOrigins;
//       })(),
//     },
//   },
//
//   compiler: {
//     removeConsole: process.env.NODE_ENV === 'production',
//   },
//
//   webpack: (config, { isServer }) => {
//     // Bundle analyzer
//     if (process.env.ANALYZE === 'true') {
//       const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
//       config.plugins.push(new BundleAnalyzerPlugin());
//     }
//
//     // Handle Node.js modules for client-side builds
//     if (!isServer) {
//       config.resolve.fallback = {
//         ...config.resolve.fallback,
//         fs: false,
//         path: false,
//         crypto: false,
//         stream: false,
//         util: false,
//         buffer: false,
//         process: false,
//         os: false,
//       };
//     }
//
//     return config;
//   },
//
//   // Output configuration
//   output: 'standalone',
//   distDir: '.next',
//
//   // Environment variables
//   env: {
//     NEXT_PUBLIC_VERSION: process.env.npm_package_version,
//   },
//
//   // Security headers
//   async headers() {
//     return [
//       {
//         source: '/(.*)',
//         headers: securityHeaders,
//       },
//     ];
//   },
//
//   // Image optimization
//   images: {
//     formats: ['image/avif', 'image/webp'],
//     deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
//     imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
//   },
//
//   // Enable gzip compression
//   compress: true,
//
//   // PWA configuration placeholder
//   // pwa: {
//   //   dest: 'public',
//   //   register: true,
//   //   skipWaiting: true,
//   // },
// };

module.exports = nextConfig;

// module.exports = {
//   transpilePackages: ['ui'],
//   output: 'standalone',
//   eslint: {
//     ignoreDuringBuilds: true,
//   },
// };
