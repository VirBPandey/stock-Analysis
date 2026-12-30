import { ShareholdingCategory, ShareholdingEntry } from '../types';

export const SHAREHOLDING_CATEGORIES: ShareholdingCategory[] = [
  'Promoters',
  'FII',
  'DII',
  'Mutual Funds',
  'Public/Retail',
  'Others',
];

const CATEGORY_ALIASES: Record<ShareholdingCategory, string[]> = {
  Promoters: ['promoters', 'promoter', 'promoter holding'],
  FII: ['fii', 'fpis', 'fpi', 'foreign institutional', 'foreign institutional investors'],
  DII: ['dii', 'domestic institutional', 'domestic institutional investors'],
  'Mutual Funds': ['mutual funds', 'mutual fund', 'mf', 'mfs'],
  'Public/Retail': ['public/retail', 'public', 'retail', 'public retail', 'general public'],
  Others: ['others', 'other'],
};

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseShareholdingPattern(text: string): ShareholdingEntry[] | null {
  if (!text || !text.trim()) return null;

  const result: ShareholdingEntry[] = SHAREHOLDING_CATEGORIES.map(category => ({
    category,
    percentage: 0,
  }));
  let found = false;

  const segments = text
    .replace(/\r/g, '\n')
    .split(/[,;|\n]+|\s+\/\s+/)
    .map(segment => segment.trim())
    .filter(Boolean);

  for (const segment of segments) {
    let matchedCategory: ShareholdingCategory | null = null;
    for (const category of SHAREHOLDING_CATEGORIES) {
      const aliasMatched = CATEGORY_ALIASES[category].some(alias =>
        new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i').test(segment)
      );
      if (aliasMatched) {
        matchedCategory = category;
        break;
      }
    }
    if (!matchedCategory) continue;

    const numberMatch = segment.match(/(?:\b|-)(\d+(?:[.,]\d+)?)\s*%?/);
    if (!numberMatch) continue;

    const percentage = Number(numberMatch[1].replace(',', '.'));
    if (Number.isFinite(percentage) && percentage >= 0 && percentage <= 100) {
      const entry = result.find(item => item.category === matchedCategory);
      if (entry) entry.percentage = percentage;
      found = true;
    }
  }

  return found ? result : null;
}

export function serializeShareholdingPattern(entries: ShareholdingEntry[]): string {
  return SHAREHOLDING_CATEGORIES
    .map(category => {
      const entry = entries.find(item => item.category === category);
      const percentage = entry ? entry.percentage : 0;
      const formatted = Number.isInteger(percentage)
        ? percentage.toString()
        : percentage.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
      return `${category}: ${formatted}%`;
    })
    .join(', ');
}

export function getShareholdingTotal(entries: ShareholdingEntry[]): number {
  const total = entries.reduce((sum, entry) => sum + (Number.isFinite(entry.percentage) ? entry.percentage : 0), 0);
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function isShareholdingTotalValid(entries: ShareholdingEntry[]): boolean {
  const difference = Math.round((getShareholdingTotal(entries) - 100) * 100) / 100;
  return Math.abs(difference) <= 0.01;
}

export function isShareholdingTextValid(text: string): boolean {
  if (!text || !text.trim()) return true;

  const parsed = parseShareholdingPattern(text);
  return parsed ? isShareholdingTotalValid(parsed) : true;
}
