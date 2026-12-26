import { Injectable, signal } from '@angular/core';

import { readStored, writeStored } from '../../core/storage';
import { PrayerId } from '../prayer/prayer-schedule';

type Log = Readonly<Record<string, readonly PrayerId[]>>;
const KEY = 'mawaqeet.prayer-log';

@Injectable({ providedIn: 'root' })
export class PrayerLogStore {
  private readonly stored = readStored<Log | null>(KEY, null);
  private readonly log = signal<Log>(this.stored && typeof this.stored === 'object' && !Array.isArray(this.stored) ? this.stored : {});

  on(day: string): readonly PrayerId[] {
    const prayers = this.log()[day];
    return Array.isArray(prayers) ? prayers : [];
  }

  toggle(day: string, id: PrayerId): void {
    const now = this.on(day);
    this.log.update((log) => ({ ...log, [day]: now.includes(id) ? now.filter((p) => p !== id) : [...now, id] }));
    writeStored(KEY, this.log());
  }
}
