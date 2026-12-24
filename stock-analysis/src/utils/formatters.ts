/**
 * Data Formatting Utilities
 * 
 * Helper functions for formatting numbers, dates, and other data types
 * for display in the UI.
 */

/**
 * Format currency values
 * @example
 * formatCurrency(1234.56) // "$1,234.56"
 */
export const formatCurrency = (
  value: number | undefined,
  currency: string = 'USD'
): string => {
  if (value === undefined || value === null) return 'N/A';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Format percentage values
 * @example
 * formatPercentage(0.1234) // "12.34%"
 */
export const formatPercentage = (
  value: number | undefined,
  decimals: number = 2
): string => {
  if (value === undefined || value === null) return 'N/A';
  
  return `${(value * 100).toFixed(decimals)}%`;
};

/**
 * Format decimal numbers
 * @example
 * formatDecimal(12.3456, 2) // "12.35"
 */
export const formatDecimal = (
  value: number | undefined,
  decimals: number = 2
): string => {
  if (value === undefined || value === null) return 'N/A';
  
  return value.toFixed(decimals);
};

/**
 * Format date to readable string
 * @example
 * formatDate(new Date('2024-01-15')) // "Jan 15, 2024"
 */
export const formatDate = (
  date: string | Date | undefined,
  format: 'short' | 'long' = 'short'
): string => {
  if (!date) return 'N/A';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const formatOptions: Intl.DateTimeFormatOptions = 
    format === 'short'
      ? { month: 'short', day: 'numeric', year: 'numeric' }
      : { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };

  return new Intl.DateTimeFormat('en-US', formatOptions).format(dateObj);
};

/**
 * Format number with commas
 * @example
 * formatNumber(1234567) // "1,234,567"
 */
export const formatNumber = (
  value: number | undefined,
  decimals: number = 0
): string => {
  if (value === undefined || value === null) return 'N/A';
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

/**
 * Get days remaining until target date
 * @example
 * getDaysRemaining('2024-03-15') // { days: 45, isOverdue: false }
 */
export const getDaysRemaining = (
  targetDate: string | undefined
): { days: number; isOverdue: boolean } => {
  if (!targetDate) return { days: 0, isOverdue: false };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);

  const diff = target.getTime() - today.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  return {
    days: Math.abs(days),
    isOverdue: days < 0,
  };
};

/**
 * Truncate text with ellipsis
 * @example
 * truncateText('This is a long text', 10) // "This is a..."
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Convert rating enum to display label
 * @example
 * formatRating('strong_buy') // "Strong Buy"
 */
export const formatRating = (rating: string | undefined): string => {
  if (!rating) return 'N/A';
  
  const ratingMap: Record<string, string> = {
    'strong_buy': 'Strong Buy',
    'buy': 'Buy',
    'hold': 'Hold',
    'sell': 'Sell',
    'strong_sell': 'Strong Sell',
  };

  return ratingMap[rating] || rating;
};

/**
 * Convert risk level to display label
 */
export const formatRiskLevel = (risk: string | undefined): string => {
  if (!risk) return 'N/A';
  return risk.charAt(0).toUpperCase() + risk.slice(1);
};

/**
 * Convert investment horizon to display label
 */
export const formatInvestmentHorizon = (horizon: string | undefined): string => {
  if (!horizon) return 'N/A';
  return horizon.charAt(0).toUpperCase() + horizon.slice(1);
};
