import { CITIES, Place } from './cities.data';
import { nextPrayer, scheduleFor } from './prayer-schedule';
import { sunPath } from './sun-path';

const cairo = CITIES[0];

describe('prayer schedule', () => {
  it('orders the day for every city', () => {
    for (const city of CITIES) {
      const times = scheduleFor(city, new Date('2026-12-26T10:00:00Z')).map((p) => p.at.getTime());
      expect(times).toEqual([...times].sort((a, b) => a - b));
    }
  });

  it('skips sunrise when finding the next prayer', () => {
    const [fajr] = scheduleFor(cairo, new Date('2026-12-26T10:00:00Z'));
    expect(nextPrayer(cairo, new Date(fajr.at.getTime() + 60_000)).id).toBe('dhuhr');
  });

  it('moves to tomorrow’s fajr after isha', () => {
    const now = new Date('2026-12-26T21:00:00Z');
    const next = nextPrayer(cairo, now);
    expect(next.id).toBe('fajr');
    expect(next.at.getTime() - now.getTime()).toBeLessThan(12 * 3_600_000);
    expect(next.at > now).toBe(true);
  });

  it('uses the calendar day of the place, not of the device', () => {
    const auckland: Place = { id: 'x', name: 'x', latitude: -36.85, longitude: 174.76, timeZone: 'Pacific/Auckland' };
    const dhuhr = scheduleFor(auckland, new Date('2026-12-26T20:00:00Z'))[2].at;
    expect(new Intl.DateTimeFormat('en-CA', { timeZone: auckland.timeZone }).format(dhuhr)).toBe('2026-12-27');
  });

  it('puts the sun on the horizon at sunrise and sunset', () => {
    const day = scheduleFor(cairo, new Date('2026-12-26T10:00:00Z'));
    const sun = sunPath(cairo, day);
    expect(Math.abs(sun.at(day[1].at).y - sun.horizon)).toBeLessThan(3);
    expect(Math.abs(sun.at(day[4].at).y - sun.horizon)).toBeLessThan(3);
    expect(sun.at(day[2].at).y).toBeLessThan(sun.horizon);
    expect(sun.at(day[0].at).x).toBeGreaterThan(sun.at(day[5].at).x);
  });
});
