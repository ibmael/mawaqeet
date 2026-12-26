import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { countLabel, toArabicDigits } from '../../core/arabic';
import { SURAHS } from '../quran/surahs.data';
import { JUZ_STARTS, KhatmaStore } from './khatma';

@Component({
  selector: 'app-khatma-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>ختمة القرآن</h1>
      <div class="layout">
        <section class="today">
          @if (current(); as c) {
            <h2>وردك: الجزء {{ digits(c.juz) }}</h2>
            <p>يبدأ من سورة {{ c.surah }}، الآية {{ digits(c.ayah) }}</p>
          } @else {
            <h2>أتممت الختمة</h2>
            <p>تقبّل الله منك.</p>
          }
          <div class="bar" role="progressbar" aria-label="تقدم الختمة" aria-valuemin="0" aria-valuemax="30" [attr.aria-valuenow]="store.done().size"><i [style.width.%]="(store.done().size / 30) * 100"></i></div>
          <p>{{ left() }}</p>
          <div class="actions">
            @if (current(); as c) {
              <button type="button" class="btn done" (click)="store.toggle(c.juz)">أتممت الورد</button>
              <a class="btn open" [routerLink]="['/quran', c.surahId]" [queryParams]="{ ayah: c.ayah }">قراءة واستماع</a>
            } @else {
              <button type="button" class="btn done" (click)="store.restart()">بدء ختمة جديدة</button>
            }
          </div>
        </section>
        <section aria-labelledby="parts">
          <h2 id="parts">الأجزاء</h2>
          <p class="muted">اضغط على الجزء لتعليمه أو إلغاء تعليمه</p>
          <div class="grid">
            @for (j of parts(); track j.juz) {
              <button type="button" (click)="store.toggle(j.juz)" [attr.aria-pressed]="j.done" [class.next]="j.juz === current()?.juz" [attr.aria-label]="'الجزء ' + j.juz">{{ digits(j.juz) }}</button>
            }
          </div>
        </section>
      </div>
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 32px 48px; margin-top: 20px; }
    h2 { font-size: 22px; }
    .today { padding: 28px; border-radius: 18px; background: var(--cobalt); color: var(--white); display: flex; flex-direction: column; gap: 14px; }
    .today h2 { font-size: clamp(28px, 3.4vw, 40px); }
    .bar { height: 10px; border-radius: 5px; background: #45609f; overflow: hidden; }
    .bar i { display: block; height: 100%; background: var(--sun); transition: width 0.4s; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
    .actions .btn { flex: 1 1 170px; }
    .done, .done:hover { background: var(--white); color: var(--cobalt); }
    .open, .open:hover { background: var(--cobalt-soft); color: var(--white); }
    .grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin-top: 14px; }
    .grid button { height: 58px; border: 2px solid transparent; border-radius: 12px; background: var(--pale); font-size: 18px; font-weight: 600; transition: background-color 0.3s, color 0.3s; }
    .grid button:hover { background: var(--pale-hover); }
    .grid button.next { border-color: var(--accent); }
    .grid button[aria-pressed='true'] { background: var(--teal); color: var(--white); }
    @media (max-width: 899px) { .layout { grid-template-columns: 1fr; } .grid button { height: 50px; } }
  `,
})
export class KhatmaPage {
  protected readonly store = inject(KhatmaStore);
  protected readonly digits = toArabicDigits;
  protected readonly parts = computed(() => JUZ_STARTS.map((_, i) => ({ juz: i + 1, done: this.store.done().has(i + 1) })));
  protected readonly current = computed(() => {
    const part = this.parts().find((p) => !p.done);
    if (!part) return null;
    const [surahId, ayah] = JUZ_STARTS[part.juz - 1];
    return { juz: part.juz, surahId, ayah, surah: SURAHS[surahId - 1].name };
  });
  protected readonly left = computed(() => {
    const left = 30 - this.store.done().size;
    return left ? `باقي ${countLabel(left, 'جزء واحد', 'جزآن', 'أجزاء', 'جزءًا')}، بمعدل جزء كل يوم` : 'أتممت ٣٠ جزءًا';
  });
}
