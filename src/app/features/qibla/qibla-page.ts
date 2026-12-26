import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';

import { toArabicDigits } from '../../core/arabic';
import { PlacePicker } from '../prayer/place-picker';
import { LocationStore } from '../prayer/location';
import { directionName, kaabaDistanceKm, qiblaBearing, turnBetween } from './qibla';

type CompassEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };
type CompassClass = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

@Component({
  selector: 'app-qibla-page',
  imports: [PlacePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './qibla-page.html',
  styleUrl: './qibla-page.css',
})
export class QiblaPage {
  private readonly place = inject(LocationStore).place;
  protected readonly digits = toArabicDigits;
  protected readonly ticks = Array.from({ length: 72 }, (_, i) => ({ angle: i * 5, long: i % 18 === 0 }));
  protected readonly marks = [
    { name: 'ش', x: 150, y: 38 }, { name: 'ق', x: 262, y: 150 }, { name: 'ج', x: 150, y: 262 }, { name: 'غ', x: 38, y: 150 },
  ];

  protected readonly bearing = computed(() => qiblaBearing(this.place()));
  protected readonly degrees = computed(() => Math.round(this.bearing()));
  protected readonly direction = computed(() => directionName(this.bearing()));
  protected readonly distance = computed(() => new Intl.NumberFormat('ar-EG-u-nu-arab', { maximumFractionDigits: 0 }).format(kaabaDistanceKm(this.place())));

  protected readonly touch = navigator.maxTouchPoints > 0 && 'DeviceOrientationEvent' in globalThis;
  protected readonly message = signal('');
  /** Unwrapped, so the dial takes the short way past north; null without a compass. */
  protected readonly heading = signal<number | null>(null);
  protected readonly turn = computed(() => {
    const heading = this.heading();
    return heading === null ? null : Math.round(turnBetween(heading, this.bearing()));
  });
  protected readonly aligned = computed(() => Math.abs(this.turn() ?? 180) <= 3);
  protected readonly instruction = computed(() => {
    const turn = this.turn();
    if (turn === null) return `اتجه نحو ${this.direction()}`;
    if (this.aligned()) return 'أنت باتجاه القبلة';
    return `لِف ${turn > 0 ? 'يمينًا' : 'يسارًا'} ${toArabicDigits(Math.abs(turn))} درجة`;
  });

  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly onTurn = (event: Event) => {
    const { webkitCompassHeading, alpha, absolute } = event as CompassEvent;
    const reading = webkitCompassHeading ?? (absolute && alpha !== null ? 360 - alpha : null);
    if (reading === null) return;
    clearTimeout(this.timer);
    this.heading.update((now) => (now === null ? reading : now + turnBetween(now, reading)));
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected async startCompass(): Promise<void> {
    this.message.set('');
    const compass = DeviceOrientationEvent as CompassClass;
    const permission = await compass.requestPermission?.().catch(() => 'denied' as const);
    if (permission === 'denied') {
      this.message.set('لم يُسمح باستخدام البوصلة. فعّلها من إعدادات المتصفح، أو استخدم الزاوية الظاهرة.');
      return;
    }
    this.stop();
    addEventListener('deviceorientationabsolute', this.onTurn);
    addEventListener('deviceorientation', this.onTurn);
    this.timer = setTimeout(() => this.message.set('هذا الجهاز لا يرسل قراءة بوصلة. استخدم الزاوية الظاهرة.'), 2500);
  }

  private stop(): void {
    clearTimeout(this.timer);
    removeEventListener('deviceorientationabsolute', this.onTurn);
    removeEventListener('deviceorientation', this.onTurn);
  }
}
