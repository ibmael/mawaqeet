import { Injectable, inject, signal } from '@angular/core';

import { Chime } from '../../core/chime';
import { Preferences } from '../../core/preferences';
import { LocationStore } from './location';
import { PrayerTime, scheduleFor } from './prayer-schedule';

export const REMINDER_MINUTES = 10;
/** Background tabs may only wake once a minute, so a moment stays due for two. */
const WINDOW = 120_000;

export interface PrayerAlert {
  readonly key: string;
  readonly text: string;
}

export function dueAlerts(schedule: readonly PrayerTime[], now: Date, atAdhan: boolean, before: boolean): PrayerAlert[] {
  const due = (at: number) => now.getTime() >= at && now.getTime() < at + WINDOW;
  return schedule
    .filter((p) => p.id !== 'sunrise')
    .flatMap((p) => {
      const at = p.at.getTime();
      const alerts: PrayerAlert[] = [];
      if (before && due(at - REMINDER_MINUTES * 60_000)) alerts.push({ key: `before-${at}`, text: `باقي ١٠ دقائق على أذان ${p.name}` });
      if (atAdhan && due(at)) alerts.push({ key: `adhan-${at}`, text: `حان الآن وقت صلاة ${p.name}` });
      return alerts;
    });
}

/** Works while the page is open; alerts for a closed page need a push server. */
@Injectable({ providedIn: 'root' })
export class PrayerAlerts {
  private readonly preferences = inject(Preferences);
  private readonly location = inject(LocationStore);
  private readonly chime = inject(Chime);
  private readonly sent = new Set<string>();
  private timer: ReturnType<typeof setInterval> | undefined;

  readonly current = signal<PrayerAlert | null>(null);
  /** The browser refused system notifications; the in-page alert still shows. */
  readonly denied = signal('Notification' in globalThis && Notification.permission === 'denied');

  start(): void {
    this.timer ??= setInterval(() => this.check(new Date()), 10_000);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  check(now: Date): void {
    const { alertAtAdhan, alertBefore, sound } = this.preferences;
    if (!alertAtAdhan() && !alertBefore()) return;
    for (const alert of dueAlerts(scheduleFor(this.location.place(), now), now, alertAtAdhan(), alertBefore())) {
      if (this.sent.has(alert.key)) continue;
      this.sent.add(alert.key);
      this.current.set(alert);
      if (sound()) this.chime.alert();
      this.notify(alert);
    }
  }

  /** Call from the switch, since browsers only ask after a click. */
  async askPermission(): Promise<void> {
    await this.chime.unlock();
    if (!('Notification' in globalThis)) return;
    this.denied.set((await Notification.requestPermission()) === 'denied');
  }

  private notify(alert: PrayerAlert): void {
    if (!('Notification' in globalThis) || Notification.permission !== 'granted') return;
    try {
      new Notification('مواقيت', { body: alert.text, tag: alert.key, lang: 'ar', dir: 'rtl', icon: 'favicon.svg' });
    } catch {
      // Chrome on Android only allows notifications from a service worker.
    }
  }
}
