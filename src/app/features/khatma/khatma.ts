import { Injectable, signal } from '@angular/core';

import { readStored, writeStored } from '../../core/storage';

/** First [surah, ayah] of each juz. Source: api.alquran.cloud/v1/meta */
export const JUZ_STARTS: readonly (readonly [surah: number, ayah: number])[] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

const KEY = 'mawaqeet.khatma';

@Injectable({ providedIn: 'root' })
export class KhatmaStore {
  private readonly stored = readStored<unknown>(KEY, []);
  private readonly finished = signal<ReadonlySet<number>>(
    new Set(Array.isArray(this.stored) ? this.stored.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30) : []),
  );
  readonly done = this.finished.asReadonly();

  toggle(juz: number): void {
    const next = new Set(this.finished());
    if (!next.delete(juz)) next.add(juz);
    this.save(next);
  }

  restart(): void {
    this.save(new Set());
  }

  private save(next: ReadonlySet<number>): void {
    this.finished.set(next);
    writeStored(KEY, [...next]);
  }
}
