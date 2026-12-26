export const CATEGORIES = ['الإيمان', 'الأخلاق', 'العبادات', 'القرآن'] as const;
export const GRADES = ['صحيح', 'حسن', 'ضعيف'] as const;

export interface HadithDraft {
  readonly text: string;
  readonly narrator: string;
  readonly source: string;
  readonly number: string;
  readonly grade: string;
  readonly category: string;
}

export interface Hadith extends HadithDraft {
  readonly id: string;
  readonly status: 'pending' | 'published';
}

const seed = (id: string, category: string, text: string, narrator: string, source: string, number: string): Hadith => ({
  id, category, text, narrator, source, number, grade: 'صحيح', status: 'published',
});

/** Bukhari numbering follows Fath al-Bari; Muslim follows Abd al-Baqi. */
export const SEED_HADITHS: readonly Hadith[] = [
  seed('bukhari-1', 'الإيمان', 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى', 'عمر بن الخطاب', 'صحيح البخاري', '1'),
  seed('bukhari-6464', 'العبادات', 'سَدِّدُوا وَقَارِبُوا، وَاعْلَمُوا أَنْ لَنْ يُدْخِلَ أَحَدَكُمْ عَمَلُهُ الْجَنَّةَ، وَأَنَّ أَحَبَّ الْأَعْمَالِ أَدْوَمُهَا إِلَى اللَّهِ، وَإِنْ قَلَّ', 'عائشة', 'صحيح البخاري', '6464'),
  seed('bukhari-5027', 'القرآن', 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ', 'عثمان بن عفان', 'صحيح البخاري', '5027'),
  seed('bukhari-13', 'الأخلاق', 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', 'أنس بن مالك', 'صحيح البخاري', '13'),
  seed('muslim-223', 'العبادات', 'الطُّهُورُ شَطْرُ الْإِيمَانِ', 'أبي مالك الأشعري', 'صحيح مسلم', '223'),
  seed('muslim-55', 'الأخلاق', 'الدِّينُ النَّصِيحَةُ', 'تميم الداري', 'صحيح مسلم', '55'),
  seed('bukhari-10', 'الأخلاق', 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', 'عبد الله بن عمرو', 'صحيح البخاري', '10'),
  seed('bukhari-6018', 'الأخلاق', 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ', 'أبي هريرة', 'صحيح البخاري', '6018'),
  seed('muslim-804', 'القرآن', 'اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ', 'أبي أمامة الباهلي', 'صحيح مسلم', '804'),
];
