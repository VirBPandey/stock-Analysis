/**
 * Global Constants
 * 
 * Centralized constants used throughout the application.
 * Organized by feature/domain for easy discovery.
 */

// ============= Stock Health Thresholds =============
export const STOCK_HEALTH_THRESHOLDS = {
  CURRENT_RATIO: {
    GOOD: 1.5,
    OK: 1,
  },
  DEBT_EQUITY: {
    GOOD: 0.5,
    OK: 1,
  },
  PRICE_BOOK: {
    GOOD: 2,
    OK: 3,
    HEALTHY: 3,
  },
} as const;

// ============= Validation Constants =============
export const VALIDATION = {
  SEARCH: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 100,
  },
  STOCK: {
    MIN_PRICE: 0,
    MAX_PRICE: 100000,
  },
} as const;

// ============= Deprecated: Use VALIDATION instead =============
export const SEARCH_MIN_LENGTH = VALIDATION.SEARCH.MIN_LENGTH;

// ============= Date Formats =============
export const DATE_FORMATS = {
  SHORT: { day: '2-digit' as const, month: 'short' as const },
  FULL: { day: '2-digit' as const, month: 'short' as const, year: 'numeric' as const },
} as const;

// ============= Risk Levels =============
export const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

// ============= Investment Horizons =============
export const INVESTMENT_HORIZONS = {
  SHORT: 'short',
  MEDIUM: 'medium',
  LONG: 'long',
} as const;

// ============= Price Trends =============
export const PRICE_TRENDS = {
  BULLISH: 'bullish',
  BEARISH: 'bearish',
  SIDEWAYS: 'sideways',
} as const;

// ============= Analyst Ratings =============
export const ANALYST_RATINGS = {
  STRONG_BUY: 'strong_buy',
  BUY: 'buy',
  HOLD: 'hold',
  SELL: 'sell',
  STRONG_SELL: 'strong_sell',
} as const;

export const RATING_OPTIONS = [
  { value: ANALYST_RATINGS.STRONG_BUY, label: 'Strong Buy' },
  { value: ANALYST_RATINGS.BUY, label: 'Buy' },
  { value: ANALYST_RATINGS.HOLD, label: 'Hold' },
  { value: ANALYST_RATINGS.SELL, label: 'Sell' },
  { value: ANALYST_RATINGS.STRONG_SELL, label: 'Strong Sell' },
] as const;

export const TRANSACTION_TYPES = {
  BUY: 'buy',
  SELL: 'sell',
} as const;

export const DEFAULT_FORM_VALUES = {
  FUNDAMENTAL_SCORE: 5,
  TECHNICAL_SCORE: 5,
  RISK_LEVEL: RISK_LEVELS.MEDIUM,
  INVESTMENT_HORIZON: INVESTMENT_HORIZONS.MEDIUM,
  ANALYST_RATING: ANALYST_RATINGS.HOLD,
  PRICE_TREND: PRICE_TRENDS.SIDEWAYS,
} as const;
