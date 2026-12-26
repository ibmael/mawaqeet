import { Place } from './cities.data';
import { PrayerTime } from './prayer-schedule';

const RAD = Math.PI / 180;
const HOUR = 3_600_000;

export interface SunPath {
  /** SVG path in a 100×100 box, drawn right to left like the text around it. */
  readonly path: string;
  readonly horizon: number;
  at(date: Date): { x: number; y: number };
}

/** Places the sun by its real altitude, so the horizon falls at sunrise and sunset. */
export function sunPath(place: Place, day: readonly PrayerTime[]): SunPath {
  const time = (id: PrayerTime['id']) => day.find((p) => p.id === id)!.at.getTime();
  const noon = (time('sunrise') + time('maghrib')) / 2;
  const start = time('fajr') - HOUR;
  const end = time('isha') + HOUR;

  const noonDate = new Date(noon);
  const dayOfYear = (noon - Date.UTC(noonDate.getUTCFullYear(), 0, 0)) / 86_400_000;
  const declination = -23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365.25) * RAD;
  const latitude = place.latitude * RAD;

  const altitude = (t: number) => {
    const hourAngle = ((t - noon) / HOUR) * 15 * RAD;
    return Math.asin(Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle)) / RAD;
  };

  const steps = Array.from({ length: 73 }, (_, i) => start + ((end - start) * i) / 72);
  const heights = [...steps, noon].map(altitude);
  const top = Math.max(...heights);
  const bottom = Math.min(...heights);
  const y = (alt: number) => 12 + ((top - alt) / (top - bottom)) * 80;
  const point = (t: number) => ({ x: 100 - ((t - start) / (end - start)) * 100, y: y(altitude(t)) });

  return {
    path: steps.map((t, i) => `${i ? 'L' : 'M'}${point(t).x.toFixed(2)} ${point(t).y.toFixed(2)}`).join(''),
    horizon: y(0),
    at: (date) => point(Math.min(end, Math.max(start, date.getTime()))),
  };
}
