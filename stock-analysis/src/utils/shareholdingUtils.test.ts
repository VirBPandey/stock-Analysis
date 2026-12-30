import {
  getShareholdingTotal,
  isShareholdingTotalValid,
  isShareholdingTextValid,
  parseShareholdingPattern,
  serializeShareholdingPattern,
} from './shareholdingUtils';

describe('shareholding utilities', () => {
  test('serializes all six categories in a stable text format', () => {
    const entries = [
      { category: 'Promoters' as const, percentage: 50 },
      { category: 'FII' as const, percentage: 20 },
      { category: 'DII' as const, percentage: 10 },
      { category: 'Mutual Funds' as const, percentage: 5 },
      { category: 'Public/Retail' as const, percentage: 12.5 },
      { category: 'Others' as const, percentage: 2.5 },
    ];

    expect(serializeShareholdingPattern(entries)).toBe(
      'Promoters: 50%, FII: 20%, DII: 10%, Mutual Funds: 5%, Public/Retail: 12.5%, Others: 2.5%'
    );
  });

  test('validates totals with a small decimal tolerance', () => {
    const entries = [
      { category: 'Promoters' as const, percentage: 50 },
      { category: 'FII' as const, percentage: 20 },
      { category: 'DII' as const, percentage: 10 },
      { category: 'Mutual Funds' as const, percentage: 5 },
      { category: 'Public/Retail' as const, percentage: 12.5 },
      { category: 'Others' as const, percentage: 2.49 },
    ];
    expect(isShareholdingTotalValid(entries)).toBe(true);

    entries[5].percentage = 2;
    expect(isShareholdingTotalValid(entries)).toBe(false);
  });

  test.each([
    ['Promoters 50%, FII 20%, DII 15%, Mutual Funds 5%, Public/Retail 8%, Others 2%', 50],
    ['Promoters:50%; Foreign Institutional:25%; DII-15%; Retail:10%', 50],
    ['50% Promoter, 25% FPI, 10% Domestic Institutional, 10% Public, 5% Others', 50],
  ])('tolerantly parses free text: %s', (text, expectedPromoters) => {
    const parsed = parseShareholdingPattern(text);
    expect(parsed).not.toBeNull();
    expect(parsed?.find(entry => entry.category === 'Promoters')?.percentage).toBe(expectedPromoters);
  });

  test('parses slash-separated legacy shareholding text without splitting Public/Retail', () => {
    const parsed = parseShareholdingPattern('45% Promoters / 25% FII / 20% DII / 10% Public');

    expect(parsed).not.toBeNull();
    expect(parsed?.find(entry => entry.category === 'Promoters')?.percentage).toBe(45);
    expect(parsed?.find(entry => entry.category === 'FII')?.percentage).toBe(25);
    expect(parsed?.find(entry => entry.category === 'DII')?.percentage).toBe(20);
    expect(parsed?.find(entry => entry.category === 'Public/Retail')?.percentage).toBe(10);
    expect(parsed ? getShareholdingTotal(parsed) : 0).toBe(100);
  });

  test('reports empty and free text as optional, while legacy structured text follows its total', () => {
    expect(isShareholdingTextValid('')).toBe(true);
    expect(isShareholdingTextValid('Ownership details provided by the company')).toBe(true);
    expect(isShareholdingTextValid('45% Promoters / 25% FII / 20% DII / 10% Public')).toBe(true);
    expect(isShareholdingTextValid('45% Promoters / 25% FII / 20% DII')).toBe(false);
  });

  test('returns null for text without recognizable category holdings', () => {
    expect(parseShareholdingPattern('No ownership data available')).toBeNull();
  });
});
