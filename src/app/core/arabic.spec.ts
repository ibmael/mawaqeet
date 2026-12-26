import { countLabel, normalizeArabic, toArabicDigits, toLatinDigits } from './arabic';

describe('arabic helpers', () => {
  it('converts digits both ways', () => {
    expect(toArabicDigits(6236)).toBe('٦٢٣٦');
    expect(toLatinDigits('٦٢٣٦')).toBe('6236');
  });

  it('ignores diacritics and spelling variants', () => {
    expect(normalizeArabic('ٱلْفَاتِحَةِ')).toBe(normalizeArabic('الفاتحه'));
    expect(normalizeArabic('الأعلى')).toBe(normalizeArabic('الاعلي'));
  });

  it('follows Arabic counting rules', () => {
    const minutes = (n: number) => countLabel(n, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة');
    expect([1, 2, 5, 11, 103].map(minutes)).toEqual(['دقيقة', 'دقيقتان', '٥ دقائق', '١١ دقيقة', '١٠٣ دقائق']);
  });
});
