import { AL_FALAQ, AL_IKHLAS, AN_NAS, AYAT_AL_KURSI } from './quran-excerpts.data';

export interface Dhikr {
  readonly text: string;
  readonly source: string;
  readonly count: number;
  readonly quran?: boolean;
}

export type AdhkarSetId = 'morning' | 'evening' | 'after-prayer';

export interface AdhkarSet {
  readonly id: AdhkarSetId;
  readonly name: string;
  readonly items: readonly Dhikr[];
}

const kursi: Dhikr = { text: AYAT_AL_KURSI, source: 'آية الكرسي، سورة البقرة ٢٥٥', count: 1, quran: true };
const surahs = (count: number): Dhikr[] => [
  { text: AL_IKHLAS, source: 'سورة الإخلاص', count, quran: true },
  { text: AL_FALAQ, source: 'سورة الفلق', count, quran: true },
  { text: AN_NAS, source: 'سورة الناس', count, quran: true },
];
const sayyidAlIstighfar: Dhikr = {
  text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
  source: 'سيد الاستغفار، رواه البخاري', count: 1,
};
const shared: Dhikr[] = [
  { text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', source: 'رواه أبو داود والترمذي', count: 3 },
  { text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا', source: 'رواه أحمد، وللترمذي نحوه في المساء، وفي درجته خلاف', count: 3 },
  { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', source: 'رواه مسلم', count: 100 },
];

export const ADHKAR: readonly AdhkarSet[] = [
  {
    id: 'morning', name: 'أذكار الصباح',
    items: [
      kursi, ...surahs(3),
      { text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', source: 'رواه أبو داود والترمذي', count: 1 },
      sayyidAlIstighfar, ...shared,
    ],
  },
  {
    id: 'evening', name: 'أذكار المساء',
    items: [
      kursi, ...surahs(3),
      { text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ', source: 'رواه البخاري في الأدب المفرد', count: 1 },
      sayyidAlIstighfar,
      { text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', source: 'رواه مسلم والترمذي', count: 3 },
      ...shared,
    ],
  },
  {
    id: 'after-prayer', name: 'بعد الصلاة',
    items: [
      { text: 'أَسْتَغْفِرُ اللَّهَ', source: 'رواه مسلم', count: 3 },
      { text: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', source: 'رواه مسلم', count: 1 },
      { text: 'سُبْحَانَ اللَّهِ', source: 'رواه مسلم', count: 33 },
      { text: 'الْحَمْدُ لِلَّهِ', source: 'رواه مسلم', count: 33 },
      { text: 'اللَّهُ أَكْبَرُ', source: 'رواه مسلم', count: 33 },
      { text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', source: 'رواه مسلم', count: 1 },
      kursi, ...surahs(1),
    ],
  },
];
