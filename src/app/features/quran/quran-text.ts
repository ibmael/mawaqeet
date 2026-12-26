import { normalizeArabic } from '../../core/arabic';

interface SurahResponse {
  data: { ayahs: { numberInSurah: number; text: string }[] };
}

export interface Ayah {
  readonly number: number;
  readonly text: string;
}

export const surahTextUrl = (id: number): string => `https://api.alquran.cloud/v1/surah/${id}/quran-uthmani`;

/** The basmala is an ayah only in Al-Fatihah, and At-Tawbah opens without it. */
export const opensWithBasmala = (id: number): boolean => id !== 1 && id !== 9;

/** The source joins the basmala to the first ayah; the page shows it on its own line. */
export function parseSurah(id: number, response: unknown): Ayah[] {
  return (response as SurahResponse).data.ayahs.map(({ numberInSurah, text }) => {
    // A pause mark after a space floats away from its word, so attach it.
    let clean = text.replace(/\uFEFF/g, '').replace(/\s+(?=[\u06D6-\u06DC])/g, '').trim();
    if (numberInSurah === 1 && opensWithBasmala(id)) {
      const words = clean.split(/\s+/);
      if (words.length > 4 && normalizeArabic(words[0]) === 'بسم') clean = words.slice(4).join(' ');
    }
    return { number: numberInSurah, text: clean };
  });
}
