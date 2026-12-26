export const toArabicDigits = (value: string | number): string =>
  String(value).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

export const toLatinDigits = (value: string): string =>
  value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** Lets a search match regardless of diacritics and alef/ya/ta marbuta spelling. */
export const normalizeArabic = (value: string): string =>
  value
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\uFEFF]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();

/** Arabic counted nouns: 1 and 2 stand alone, 3–10 take the plural, 11+ the singular. */
export function countLabel(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  const tail = n % 100;
  return `${toArabicDigits(n)} ${tail >= 3 && tail <= 10 ? few : many}`;
}
