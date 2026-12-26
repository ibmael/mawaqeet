import { TestBed } from '@angular/core/testing';

import { Preferences } from '../../core/preferences';
import { CITIES } from './cities.data';
import { PrayerAlerts, dueAlerts } from './prayer-alerts';
import { scheduleFor } from './prayer-schedule';

const day = scheduleFor(CITIES[0], new Date('2026-12-26T10:00:00Z'));
const after = (index: number, seconds: number) => new Date(day[index].at.getTime() + seconds * 1000);

describe('prayer alerts', () => {
  it('fires at the adhan and ten minutes before, never for sunrise', () => {
    expect(dueAlerts(day, after(3, 5), true, true).map((a) => a.text)).toEqual(['حان الآن وقت صلاة العصر']);
    expect(dueAlerts(day, after(3, -595), true, true).map((a) => a.text)).toEqual(['باقي ١٠ دقائق على أذان العصر']);
    expect(dueAlerts(day, after(1, 5), true, true)).toEqual([]);
    expect(dueAlerts(day, after(3, 300), true, true)).toEqual([]);
  });

  it('shows each alert once and only when switched on', () => {
    localStorage.clear();
    const alerts = TestBed.inject(PrayerAlerts);
    alerts.check(after(3, 5));
    expect(alerts.current()).toBeNull();
    TestBed.inject(Preferences).alertAtAdhan.set(true);
    alerts.check(after(3, 5));
    expect(alerts.current()?.text).toContain('العصر');
    alerts.current.set(null);
    alerts.check(after(3, 20));
    expect(alerts.current()).toBeNull();
  });
});
