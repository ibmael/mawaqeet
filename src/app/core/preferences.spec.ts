import { TestBed } from '@angular/core/testing';

import { Preferences } from './preferences';

describe('Preferences', () => {
  beforeEach(() => localStorage.clear());

  it('applies and remembers the theme', () => {
    TestBed.inject(Preferences).theme.set('dark');
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    TestBed.resetTestingModule();
    expect(TestBed.inject(Preferences).theme()).toBe('dark');
  });

  it('falls back when saved data is damaged', () => {
    localStorage.setItem('mawaqeet.preferences', 'null');
    const preferences = TestBed.inject(Preferences);
    expect([preferences.theme(), preferences.sound(), preferences.alertAtAdhan()]).toEqual(['auto', true, false]);
  });
});
