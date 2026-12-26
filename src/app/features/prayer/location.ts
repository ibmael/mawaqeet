import { Injectable, signal } from '@angular/core';

import { readStored, writeStored } from '../../core/storage';
import { CITIES, Place } from './cities.data';

const KEY = 'mawaqeet.place';

function isPlace(value: Place | null): value is Place {
  return !!value && typeof value.latitude === 'number' && typeof value.longitude === 'number' && typeof value.timeZone === 'string';
}

@Injectable({ providedIn: 'root' })
export class LocationStore {
  private readonly stored = readStored<Place | null>(KEY, null);
  readonly place = signal<Place>(isPlace(this.stored) ? this.stored : CITIES[0]);
  readonly locating = signal(false);
  readonly error = signal('');

  chooseCity(id: string): void {
    const city = CITIES.find((c) => c.id === id);
    if (city) this.set(city);
  }

  /** The position stays in this browser; times are calculated locally. */
  useDevice(): void {
    if (!navigator.geolocation) {
      this.error.set('المتصفح لا يدعم تحديد الموقع. اختر مدينتك من القائمة.');
      return;
    }
    this.error.set('');
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.locating.set(false);
        this.set({
          id: 'device', name: 'موقعك الحالي', latitude: coords.latitude, longitude: coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      },
      () => {
        this.locating.set(false);
        this.error.set('لم نتمكن من تحديد موقعك. اسمح بالوصول إلى الموقع، أو اختر مدينتك من القائمة.');
      },
      { timeout: 10_000, maximumAge: 3_600_000 },
    );
  }

  private set(place: Place): void {
    this.error.set('');
    this.place.set(place);
    writeStored(KEY, place);
  }
}
