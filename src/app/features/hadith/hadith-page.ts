import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';

import { toArabicDigits } from '../../core/arabic';
import { HadithStore } from './hadith-store';
import { CATEGORIES } from './hadith.data';

const ALL = 'الكل';

@Component({
  selector: 'app-hadith-page',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="today">
      <div class="page">
        <div class="head">
          <h1>حديث اليوم</h1>
          <a class="btn" routerLink="/hadith/add"><ng-icon name="lucidePlus" size="20" aria-hidden="true" />إضافة حديث</a>
        </div>
        <blockquote>«{{ today.text }}»</blockquote>
        <p>عن {{ today.narrator }}، {{ today.source }} {{ digits(today.number) }}</p>
      </div>
    </section>

    <div class="page">
      @if (store.pending().length) {
        <section class="pending" aria-labelledby="pending-title">
          <h2 id="pending-title">بانتظار المراجعة</h2>
          @for (h of store.pending(); track h.id) {
            <a [routerLink]="['/hadith', h.id, 'review']"><span>{{ h.text }}</span><strong>مراجعة</strong></a>
          }
        </section>
      }
      <h2>الأحاديث</h2>
      <div class="chips" role="group" aria-label="التصنيف">
        @for (c of categories; track c) {
          <button type="button" class="chip" (click)="category.set(c)" [attr.aria-pressed]="c === category()">{{ c }}</button>
        }
      </div>
      <div class="list">
        @for (h of list(); track h.id) {
          <article>
            <p class="quote">«{{ h.text }}»</p>
            <p class="muted">عن {{ h.narrator }}، {{ h.source }} {{ digits(h.number) }}، {{ h.grade }}</p>
          </article>
        } @empty {
          <p>لا توجد أحاديث في هذا التصنيف بعد.</p>
        }
      </div>
    </div>
  `,
  styles: `
    .today { background: var(--band); color: var(--white); }
    .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .head .btn { min-height: 44px; padding: 0 14px; font-size: 15px; background: var(--white); color: var(--ink); }
    blockquote { margin: 16px 0 8px; font: 400 clamp(27px, 4.4vw, 48px)/1.8 var(--font-text); text-wrap: balance; }
    h2 { margin-bottom: 12px; font-size: 24px; }
    .pending { margin-bottom: 32px; }
    .pending a { display: flex; align-items: center; gap: 16px; min-height: 56px; padding: 8px 16px; margin-bottom: 8px; border-radius: 12px; background: var(--pale); color: var(--text); text-decoration: none; }
    .pending span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 400 20px/1.7 var(--font-text); }
    .pending strong { color: var(--accent); }
    .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); column-gap: 48px; margin-top: 8px; }
    article { padding: 16px 0 14px; border-bottom: 1px solid var(--line); }
    .quote { font-size: 23px; }
    article .muted { font-size: 15px; }
  `,
})
export class HadithPage {
  protected readonly store = inject(HadithStore);
  protected readonly digits = toArabicDigits;
  protected readonly today = this.store.ofDay(new Date());
  protected readonly categories = [ALL, ...CATEGORIES];
  protected readonly category = signal(ALL);
  protected readonly list = computed(() => this.store.published().filter((h) => this.category() === ALL || h.category === this.category()));
}
