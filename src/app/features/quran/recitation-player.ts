import { Injectable, computed, signal } from '@angular/core';

import { readStored, writeStored } from '../../core/storage';
import { SURAHS } from './surahs.data';

export interface Reciter {
  readonly id: string;
  readonly name: string;
  readonly fullName: string;
  /** Folder on everyayah.com, one MP3 per ayah. */
  readonly folder: string;
}

export const RECITERS: readonly Reciter[] = [
  { id: 'husary', name: 'الحصري', fullName: 'محمود خليل الحصري', folder: 'Husary_128kbps' },
  { id: 'minshawi', name: 'المنشاوي', fullName: 'محمد صديق المنشاوي', folder: 'Minshawy_Murattal_128kbps' },
  { id: 'abdulbasit', name: 'عبد الباسط', fullName: 'عبد الباسط عبد الصمد', folder: 'Abdul_Basit_Murattal_192kbps' },
];

export const SPEEDS = [1, 1.25, 1.5, 0.75] as const;
const KEY = 'mawaqeet.reciter';

export function ayahUrl(folder: string, surah: number, ayah: number): string {
  const pad = (n: number) => String(n).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${pad(surah)}${pad(ayah)}.mp3`;
}

@Injectable({ providedIn: 'root' })
export class RecitationPlayer {
  private readonly audio = new Audio();
  private readonly upcoming = new Audio();

  private readonly surahId = signal<number | null>(null);
  readonly surah = computed(() => SURAHS.find((s) => s.id === this.surahId()) ?? null);
  readonly ayah = signal(1);
  readonly playing = signal(false);
  readonly repeat = signal(false);
  readonly speed = signal<number>(1);
  readonly failed = signal(false);
  readonly reciter = signal(RECITERS.find((r) => r.id === readStored(KEY, '')) ?? RECITERS[0]);

  constructor() {
    this.upcoming.preload = 'auto';
    this.audio.addEventListener('play', () => this.playing.set(true));
    this.audio.addEventListener('pause', () => this.playing.set(false));
    this.audio.addEventListener('ended', () => this.advance());
    this.audio.addEventListener('error', () => {
      if (this.surahId() === null) return;
      this.playing.set(false);
      this.failed.set(true);
    });
  }

  play(surahId: number, ayah = 1): void {
    const surah = SURAHS.find((s) => s.id === surahId);
    if (!surah || ayah < 1 || ayah > surah.ayahs) return;
    this.surahId.set(surahId);
    this.ayah.set(ayah);
    this.failed.set(false);
    this.audio.src = ayahUrl(this.reciter().folder, surahId, ayah);
    this.audio.playbackRate = this.speed();
    this.start();
    // Fetch the next ayah early so the recitation does not pause between ayahs.
    if (ayah < surah.ayahs) this.upcoming.src = ayahUrl(this.reciter().folder, surahId, ayah + 1);
  }

  toggle(): void {
    const id = this.surahId();
    if (id === null) return;
    if (this.playing()) this.audio.pause();
    else if (this.failed()) this.play(id, this.ayah());
    else this.start();
  }

  step(by: 1 | -1): void {
    const id = this.surahId();
    if (id !== null) this.play(id, this.ayah() + by);
  }

  stop(): void {
    this.surahId.set(null);
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.upcoming.removeAttribute('src');
    this.playing.set(false);
    this.failed.set(false);
  }

  chooseReciter(id: string): void {
    const reciter = RECITERS.find((r) => r.id === id);
    if (!reciter || reciter === this.reciter()) return;
    const wasPlaying = this.playing();
    this.reciter.set(reciter);
    writeStored(KEY, id);
    const surahId = this.surahId();
    if (surahId === null) return;
    if (wasPlaying) this.play(surahId, this.ayah());
    else this.audio.src = ayahUrl(reciter.folder, surahId, this.ayah());
  }

  cycleSpeed(): void {
    const next = SPEEDS[(SPEEDS.indexOf(this.speed() as (typeof SPEEDS)[number]) + 1) % SPEEDS.length];
    this.speed.set(next);
    // Loading a new file resets playbackRate to the default rate.
    this.audio.defaultPlaybackRate = next;
    this.audio.playbackRate = next;
  }

  private advance(): void {
    const surah = this.surah();
    if (!surah) return;
    if (this.repeat()) this.play(surah.id, this.ayah());
    else if (this.ayah() < surah.ayahs) this.play(surah.id, this.ayah() + 1);
    else this.playing.set(false);
  }

  private start(): void {
    this.audio.play().catch((error: unknown) => {
      // Moving to another ayah cancels the pending one; that is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      this.playing.set(false);
      this.failed.set(true);
    });
  }
}
