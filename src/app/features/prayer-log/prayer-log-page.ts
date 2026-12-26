import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

import { toArabicDigits } from '../../core/arabic';
import { LocationStore } from '../prayer/location';
import { dayKey, scheduleFor } from '../prayer/prayer-schedule';
import { PrayerLogStore } from './prayer-log-store';

@Component({
  selector: 'app-prayer-log-page',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>صلواتي</h1>
      <div class="layout">
        <section aria-labelledby="day">
          <h2 id="day">{{ selected().title }}</h2>
          <p class="muted" role="status">{{ summary() }}</p>
          <ul>
            @for (p of rows(); track p.id) {
              <li>
                <button type="button" (click)="log.toggle(selected().key, p.id)" [disabled]="p.later" [attr.aria-pressed]="p.done">
                  <span class="tick"><ng-icon name="lucideCheck" size="20" aria-hidden="true" /></span>
                  <span>{{ p.name }}</span><span class="time">{{ p.later ? 'لم يدخل وقتها' : p.time }}</span>
                </button>
              </li>
            }
          </ul>
        </section>
        <section aria-labelledby="week">
          <h2 id="week">آخر سبعة أيام</h2>
          <p class="muted">اختر يومًا لعرضه أو تعديله</p>
          <div class="week">
            @for (d of week(); track d.key) {
              <button type="button" (click)="offset.set(d.offset)" [attr.aria-pressed]="d.offset === offset()" [attr.aria-label]="d.title + '، ' + d.count + ' من 5'">
                <span class="cells" aria-hidden="true">
                  @for (i of five; track i) { <i [class.on]="i < d.count"></i> }
                </span>
                {{ d.name }}
              </button>
            }
          </div>
        </section>
      </div>
      <p class="muted">السجل محفوظ في هذا المتصفح فقط.</p>
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 56px; margin: 20px 0 28px; }
    h2 { font-size: 22px; }
    ul { display: flex; flex-direction: column; gap: 8px; margin: 14px 0 0; padding: 0; list-style: none; }
    li button { width: 100%; display: flex; align-items: center; gap: 14px; min-height: 62px; padding: 0 16px; border: 0; border-radius: 14px; background: var(--pale); font-size: 19px; font-weight: 600; transition: background-color 0.25s, color 0.25s; }
    li button:hover:enabled { background: var(--pale-hover); }
    li button[aria-pressed='true'], li button[aria-pressed='true']:hover { background: var(--teal); color: var(--white); }
    li button:disabled { cursor: not-allowed; color: var(--muted); }
    .tick { width: 30px; height: 30px; display: grid; place-items: center; border: 2px solid currentColor; border-radius: 50%; }
    .tick ng-icon { transform: scale(0); transition: transform 0.3s cubic-bezier(0.3, 1.6, 0.5, 1); }
    [aria-pressed='true'] .tick ng-icon { transform: scale(1); }
    .time { margin-inline-start: auto; font-size: 16px; font-weight: 500; }
    .week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin-top: 14px; }
    .week button { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 8px 4px; border: 0; border-radius: 12px; background: none; font-size: 14px; }
    .week button:hover, .week button[aria-pressed='true'] { background: var(--pale); }
    .week button[aria-pressed='true'] { font-weight: 700; }
    .cells { width: 100%; height: clamp(110px, 18vw, 250px); display: flex; flex-direction: column-reverse; gap: 4px; }
    .cells i { flex: 1; border-radius: 5px; background: var(--line); transition: background-color 0.3s; }
    .cells i.on { background: var(--teal); }
    @media (max-width: 899px) { .layout { grid-template-columns: 1fr; } }
  `,
})
export class PrayerLogPage {
  protected readonly log = inject(PrayerLogStore);
  private readonly place = inject(LocationStore).place;
  private readonly now = signal(new Date());
  protected readonly five = [0, 1, 2, 3, 4];
  /** 0 is today, -6 the oldest day shown. */
  protected readonly offset = signal(0);

  protected readonly week = computed(() =>
    [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
      const key = dayKey(this.place(), this.now(), offset);
      const date = new Date(`${key}T12:00:00Z`);
      const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-EG-u-nu-arab', { timeZone: 'UTC', ...options }).format(date);
      return {
        offset, key, count: this.log.on(key).length,
        name: format({ weekday: 'long' }).replace(/^ال/, ''),
        title: offset === 0 ? 'اليوم' : format({ weekday: 'long', day: 'numeric', month: 'long' }),
      };
    }),
  );
  protected readonly selected = computed(() => this.week().find((d) => d.offset === this.offset())!);
  protected readonly rows = computed(() => {
    const done = this.log.on(this.selected().key);
    const clock = new Intl.DateTimeFormat('ar-EG-u-nu-arab', { timeZone: this.place().timeZone, hour: 'numeric', minute: '2-digit' });
    return scheduleFor(this.place(), this.now(), this.offset())
      .filter((p) => p.id !== 'sunrise')
      .map((p) => ({ id: p.id, name: p.name, time: clock.format(p.at), done: done.includes(p.id), later: p.at > this.now() }));
  });
  protected readonly summary = computed(() => {
    const { count } = this.selected();
    return count === 5 ? 'سجّلت الصلوات الخمس' : `سجّلت ${toArabicDigits(count)} من ٥`;
  });

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 30_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
