import { TestBed } from '@angular/core/testing';

import { parseSurah } from './quran-text';
import { RecitationPlayer, ayahUrl } from './recitation-player';
import { SURAHS } from './surahs.data';

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const response = (...texts: string[]) => ({ data: { ayahs: texts.map((text, i) => ({ numberInSurah: i + 1, text })) } });

describe('surah data', () => {
  it('has the full Quran', () => {
    expect(SURAHS.length).toBe(114);
    expect(SURAHS.reduce((sum, s) => sum + s.ayahs, 0)).toBe(6236);
  });
});

describe('parseSurah', () => {
  it('separates the basmala from the first ayah', () => {
    expect(parseSurah(112, response(`${BASMALA} قُلْ هُوَ ٱللَّهُ أَحَدٌ`))[0].text).toBe('قُلْ هُوَ ٱللَّهُ أَحَدٌ');
    expect(parseSurah(95, response('بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ وَٱلتِّينِ وَٱلزَّيْتُونِ'))[0].text).toBe('وَٱلتِّينِ وَٱلزَّيْتُونِ');
  });

  it('keeps it in Al-Fatihah and leaves At-Tawbah whole', () => {
    expect(parseSurah(1, response(`\uFEFF${BASMALA}`))[0].text).toBe(BASMALA);
    expect(parseSurah(9, response('بَرَآءَةٌۭ مِّنَ ٱللَّهِ وَرَسُولِهِۦٓ إِلَى'))[0].text).toContain('بَرَآءَةٌۭ');
  });
});

describe('pause marks', () => {
  it('attaches them to the word before', () => {
    expect(parseSurah(9, response('ٱلْقَيُّومُ \u06DA لَا'))[0].text).toBe('ٱلْقَيُّومُ\u06DA لَا');
  });
});

describe('RecitationPlayer', () => {
  let player: RecitationPlayer;
  let main: HTMLAudioElement;

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
      main = this as HTMLAudioElement;
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event('pause'));
    });
    player = TestBed.inject(RecitationPlayer);
  });
  afterEach(() => vi.restoreAllMocks());

  it('builds padded file names', () => {
    expect(ayahUrl('Husary_128kbps', 2, 7)).toBe('https://everyayah.com/data/Husary_128kbps/002007.mp3');
  });

  it('continues to the next ayah and stops at the end', () => {
    player.play(112, 3);
    main.dispatchEvent(new Event('ended'));
    expect(player.ayah()).toBe(4);
    main.dispatchEvent(new Event('ended'));
    expect(player.ayah()).toBe(4);
    expect(player.playing()).toBe(false);
  });

  it('stays on the ayah while repeating', () => {
    player.repeat.set(true);
    player.play(112, 2);
    main.dispatchEvent(new Event('ended'));
    expect(player.ayah()).toBe(2);
    expect(player.playing()).toBe(true);
  });

  it('never steps outside the surah', () => {
    player.play(112, 1);
    player.step(-1);
    expect(player.ayah()).toBe(1);
  });

  it('keeps the ayah when the reciter changes', () => {
    player.play(112, 2);
    player.chooseReciter('minshawi');
    expect(main.src).toContain('Minshawy_Murattal_128kbps/112002.mp3');
  });
});
