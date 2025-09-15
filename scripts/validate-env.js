#!/usr/bin/env node

/**
 * Environment Validation Script
 * 
 * This script validates that all required environment variables are set
 * for the specified environment (QA or Production).
 */

const fs = require('fs');
const path = require('path');

// Load environment configuration
const loadEnvironmentConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  const targetEnv = process.env.TARGET_ENV || env;
  
  // Load environment-specific .env file
  if (targetEnv === 'qa' && env === 'production') {
    require('dotenv').config({ path: '.env.qa' });
  } else if (targetEnv === 'production' && env === 'production') {
    require('dotenv').config({ path: '.env.production' });
  }
  
  // Always load .env.local for overrides (highest priority)
  require('dotenv').config({ path: '.env.local' });
};

// Load environment configuration
loadEnvironmentConfig();

// Required environment variables for each environment
const requiredVars = {
  // Core application variables (required for all environments)
  core: [
    'NODE_ENV',
    'NEXT_PUBLIC_ENV',
    'NEXT_PUBLIC_APP_NAME',
    'NEXT_PUBLIC_API_URL',
    'JWT_SECRET',
    'NEXTAUTH_SECRET',
  ],
  
  // QA-specific requirements
  qa: [
    'NEXT_PUBLIC_APP_URL',
    'NEXT_PUBLIC_WS_URL',
    'DATABASE_URL',
  ],
  
  // Production-specific requirements
  production: [
    'NEXT_PUBLIC_APP_URL',
    'NEXT_PUBLIC_WS_URL',
    'DATABASE_URL',
    'NVD_API_KEY',
  ],
};

// Optional but recommended variables
const recommendedVars = [
  'NEXT_PUBLIC_CDN_URL',
  'NEXT_PUBLIC_POSTHOG_KEY',
  'NEXT_PUBLIC_SENTRY_DSN',
  'CSRF_SECRET',
  'REFRESH_TOKEN_EXPIRES_IN',
];

// Validate environment variables
const validateEnvironment = () => {
  const targetEnv = process.env.TARGET_ENV || process.env.NODE_ENV || 'development';
  const env = process.env.NEXT_PUBLIC_ENV || targetEnv;
  
  console.log(`🔍 Validating environment: ${env}`);
  console.log(`📁 Target environment: ${targetEnv}`);
  console.log('');
  
  // Check if environment file exists
  const envFile = `.env.${targetEnv}`;
  if (!fs.existsSync(envFile)) {
    console.error(`❌ Environment file not found: ${envFile}`);
    console.log(`💡 Run: npm run env:setup:${targetEnv} to create the environment file`);
    process.exit(1);
  }
  
  console.log(`✅ Environment file found: ${envFile}`);
  
  // Get required variables for this environment
  const required = [...requiredVars.core];
  if (requiredVars[targetEnv]) {
    required.push(...requiredVars[targetEnv]);
  }
  
  // Check required variables
  const missing = [];
  const present = [];
  
  required.forEach(varName => {
    if (!process.env[varName]) {
      missing.push(varName);
    } else {
      present.push(varName);
    }
  });
  
  // Check recommended variables
  const missingRecommended = [];
  recommendedVars.forEach(varName => {
    if (!process.env[varName]) {
      missingRecommended.push(varName);
    }
  });
  
  // Display results
  console.log('');
  console.log('📋 Validation Results:');
  console.log('');
  
  if (present.length > 0) {
    console.log('✅ Required variables present:');
    present.forEach(varName => {
      const value = process.env[varName];
      const displayValue = varName.includes('SECRET') || varName.includes('KEY') || varName.includes('PASSWORD')
        ? '***' + value.slice(-4)
        : value;
      console.log(`   ${varName}=${displayValue}`);
    });
    console.log('');
  }
  
  if (missing.length > 0) {
    console.log('❌ Missing required variables:');
    missing.forEach(varName => {
      console.log(`   ${varName}`);
    });
    console.log('');
  }
  
  if (missingRecommended.length > 0) {
    console.log('⚠️  Missing recommended variables:');
    missingRecommended.forEach(varName => {
      console.log(`   ${varName}`);
    });
    console.log('');
  }
  
  // Validate specific values
  const validationErrors = [];
  
  // Validate URLs
  const urlVars = ['NEXT_PUBLIC_API_URL', 'NEXT_PUBLIC_APP_URL', 'NEXT_PUBLIC_WS_URL'];
  urlVars.forEach(varName => {
    const value = process.env[varName];
    if (value && !value.match(/^https?:\/\//) && !value.match(/^wss?:\/\//)) {
      validationErrors.push(`${varName} should be a valid URL (starting with http://, https://, ws://, or wss://)`);
    }
  });
  
  // Validate environment consistency
  if (process.env.NEXT_PUBLIC_ENV !== targetEnv) {
    validationErrors.push(`NEXT_PUBLIC_ENV (${process.env.NEXT_PUBLIC_ENV}) should match TARGET_ENV (${targetEnv})`);
  }
  
  // Validate secrets are not default values
  const secretVars = ['JWT_SECRET', 'NEXTAUTH_SECRET', 'CSRF_SECRET'];
  secretVars.forEach(varName => {
    const value = process.env[varName];
    if (value && (value.includes('change-in-production') || value.includes('must-be-secure'))) {
      validationErrors.push(`${varName} should be changed from the default value`);
    }
  });
  
  if (validationErrors.length > 0) {
    console.log('❌ Validation errors:');
    validationErrors.forEach(error => {
      console.log(`   ${error}`);
    });
    console.log('');
  }
  
  // Final result
  if (missing.length > 0 || validationErrors.length > 0) {
    console.log('❌ Environment validation failed');
    process.exit(1);
  } else {
    console.log('✅ Environment validation passed');
    if (missingRecommended.length > 0) {
      console.log('💡 Consider setting the recommended variables for better functionality');
    }
  }
};

// Run validation
try {
  validateEnvironment();
} catch (error) {
  console.error('❌ Validation script error:', error.message);
  process.exit(1);
}
