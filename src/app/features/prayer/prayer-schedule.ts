import { CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, PrayerTimes } from 'adhan';

import { Place } from './cities.data';

export type PrayerId = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTime {
  readonly id: PrayerId;
  readonly name: string;
  readonly at: Date;
}

const NAMES: Record<PrayerId, string> = {
  fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
};
const IDS = Object.keys(NAMES) as PrayerId[];

/** Each region follows the calculation its own authority uses. */
function methodFor(place: Place): CalculationParameters {
  const params =
    place.timeZone === 'Africa/Cairo' ? CalculationMethod.Egyptian()
    : place.timeZone === 'Asia/Riyadh' ? CalculationMethod.UmmAlQura()
    : place.timeZone === 'Asia/Dubai' ? CalculationMethod.Dubai()
    : CalculationMethod.MuslimWorldLeague();
  params.highLatitudeRule = HighLatitudeRule.recommended(new Coordinates(place.latitude, place.longitude));
  return params;
}

/** The calendar day at the place, which may differ from the day on this device. */
function dayAt(place: Place, now: Date, offsetDays = 0): Date {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: place.timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return new Date(part('year'), part('month') - 1, part('day') + offsetDays);
}

/** Stable key such as 2026-12-26 for the day at the place. */
export function dayKey(place: Place, now: Date, offsetDays = 0): string {
  const day = dayAt(place, now, offsetDays);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

export function scheduleFor(place: Place, now: Date, offsetDays = 0): PrayerTime[] {
  const times = new PrayerTimes(new Coordinates(place.latitude, place.longitude), dayAt(place, now, offsetDays), methodFor(place));
  return IDS.map((id) => ({ id, name: NAMES[id], at: times[id] }));
}

/** Sunrise is on the schedule but is not a prayer, so it is never "next". */
export function nextPrayer(place: Place, now: Date): PrayerTime {
  const upcoming = scheduleFor(place, now).find((p) => p.id !== 'sunrise' && p.at > now);
  return upcoming ?? scheduleFor(place, now, 1)[0];
}
