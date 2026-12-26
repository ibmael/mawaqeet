import { Injectable, computed, signal } from '@angular/core';

import { readStored, writeStored } from '../../core/storage';
import { Hadith, HadithDraft, SEED_HADITHS } from './hadith.data';

const KEY = 'mawaqeet.hadiths';

/** Added hadiths live in this browser. Replace the storage calls when a server exists. */
@Injectable({ providedIn: 'root' })
export class HadithStore {
  private readonly stored = readStored<unknown>(KEY, []);
  private readonly added = signal<readonly Hadith[]>(Array.isArray(this.stored) ? this.stored : []);

  readonly published = computed(() => [...this.added().filter((h) => h.status === 'published'), ...SEED_HADITHS]);
  readonly pending = computed(() => this.added().filter((h) => h.status === 'pending'));
  /** False when the browser refused to keep the last change. */
  readonly saved = signal(true);

  ofDay(date: Date): Hadith {
    const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
    return SEED_HADITHS[day % SEED_HADITHS.length];
  }

  find(id: string): Hadith | undefined {
    return this.added().find((h) => h.id === id);
  }

  submit(draft: HadithDraft): string {
    const id = crypto.randomUUID();
    this.update([{ ...draft, id, status: 'pending' }, ...this.added()]);
    return id;
  }

  /** Changed wording has to be reviewed again. */
  revise(id: string, draft: HadithDraft): void {
    this.update(this.added().map((h) => (h.id === id ? { ...draft, id, status: 'pending' } : h)));
  }

  publish(id: string): void {
    this.update(this.added().map((h) => (h.id === id ? { ...h, status: 'published' } : h)));
  }

  private update(next: readonly Hadith[]): void {
    this.added.set(next);
    this.saved.set(writeStored(KEY, next));
  }
}
