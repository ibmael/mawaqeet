import { TestBed } from '@angular/core/testing';

import { PrayerLogStore } from './prayer-log-store';

describe('PrayerLogStore', () => {
  beforeEach(() => localStorage.clear());

  it('keeps each day apart and between visits', () => {
    const log = TestBed.inject(PrayerLogStore);
    log.toggle('2026-12-26', 'fajr');
    log.toggle('2026-12-26', 'asr');
    log.toggle('2026-12-26', 'fajr');
    TestBed.resetTestingModule();
    const again = TestBed.inject(PrayerLogStore);
    expect(again.on('2026-12-26')).toEqual(['asr']);
    expect(again.on('2026-12-25')).toEqual([]);
  });
});
