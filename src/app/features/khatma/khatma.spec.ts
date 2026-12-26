import { TestBed } from '@angular/core/testing';

import { SURAHS } from '../quran/surahs.data';
import { JUZ_STARTS, KhatmaStore } from './khatma';

describe('khatma', () => {
  beforeEach(() => localStorage.clear());

  it('starts all thirty parts at real ayahs, in order', () => {
    expect(JUZ_STARTS.length).toBe(30);
    const positions = JUZ_STARTS.map(([s, a]) => {
      expect(a).toBeLessThanOrEqual(SURAHS[s - 1].ayahs);
      return s * 1000 + a;
    });
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('remembers finished parts', () => {
    const store = TestBed.inject(KhatmaStore);
    store.toggle(1);
    store.toggle(2);
    store.toggle(1);
    TestBed.resetTestingModule();
    expect([...TestBed.inject(KhatmaStore).done()]).toEqual([2]);
  });
});
