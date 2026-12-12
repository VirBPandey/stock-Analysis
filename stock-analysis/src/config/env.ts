/**
 * Environment Configuration
 * 
 * This file centralizes all environment-dependent configuration.
 * Access via: import { config } from '@/config'
 */

interface AppConfig {
  api: {
    baseURL: string;
    timeout: number;
  };
  auth: {
    tokenKey: string;
    userKey: string;
  };
  validation: {
    minSearchLength: number;
    maxRetries: number;
  };
}

// Load from environment variables or use defaults
const config: AppConfig = {
  api: {
    baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5120/api',
    timeout: 10000,
  },
  auth: {
    tokenKey: 'authToken',
    userKey: 'authUser',
  },
  validation: {
    minSearchLength: 2,
    maxRetries: 3,
  },
};

export default config;
