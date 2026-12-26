import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';

import { countLabel } from '../../core/arabic';
import { LocationStore } from './location';
import { PlacePicker } from './place-picker';
import { PrayerId, nextPrayer, scheduleFor } from './prayer-schedule';
import { sunPath } from './sun-path';

@Component({
  selector: 'app-prayer-page',
  imports: [PlacePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './prayer-page.html',
  styleUrl: './prayer-page.css',
})
export class PrayerPage {
  protected readonly location = inject(LocationStore);
  private readonly now = signal(new Date());
  /** A prayer the person tapped; null follows the clock. */
  protected readonly picked = signal<PrayerId | null>(null);

  private readonly schedule = computed(() => scheduleFor(this.location.place(), this.now()));
  private readonly next = computed(() => nextPrayer(this.location.place(), this.now()));
  private readonly sun = computed(() => sunPath(this.location.place(), this.schedule()));
  protected readonly shown = computed(() => this.schedule().find((p) => p.id === this.picked()) ?? this.next());

  protected readonly path = computed(() => this.sun().path);
  protected readonly horizon = computed(() => this.sun().horizon);
  protected readonly sunAt = computed(() => this.sun().at(this.picked() ? this.shown().at : this.now()));
  protected readonly time = computed(() => {
    const [clock, period] = this.clock(this.shown().at).split(/\s+/);
    return { clock, period };
  });
  protected readonly rows = computed(() =>
    this.schedule().map((p) => ({ ...p, time: this.clock(p.at), point: this.sun().at(p.at), active: p.id === this.shown().id })),
  );

  protected readonly note = computed(() => {
    const { id, at } = this.shown();
    const minutes = Math.ceil((at.getTime() - this.now().getTime()) / 60_000);
    if (minutes <= 0) return id === 'sunrise' ? 'أشرقت الشمس اليوم' : 'دخل وقتها اليوم';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const left = [
      h && countLabel(h, 'ساعة', 'ساعتان', 'ساعات', 'ساعة'),
      m && countLabel(m, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'),
    ].filter(Boolean).join(' و');
    return `باقي ${left} على ${id === 'sunrise' ? 'الشروق' : 'الأذان'}`;
  });

  protected readonly date = computed(() => {
    const options = { timeZone: this.location.place().timeZone, day: 'numeric', month: 'long', year: 'numeric' } as const;
    return {
      hijri: new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { ...options, weekday: 'long' }).format(this.now()),
      gregorian: new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-arab', options).format(this.now()),
    };
  });

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 10_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected pick(id: PrayerId): void {
    this.picked.update((current) => (current === id ? null : id));
  }

  private clock(date: Date): string {
    return new Intl.DateTimeFormat('ar-EG-u-nu-arab', { timeZone: this.location.place().timeZone, hour: 'numeric', minute: '2-digit' }).format(date);
  }
}
