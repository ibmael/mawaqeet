import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';

import { toArabicDigits } from '../../core/arabic';
import { HadithStore } from './hadith-store';

const CHECKS = ['النص مطابق للمصدر', 'رقم الحديث صحيح', 'الدرجة منسوبة لمن حكم بها'];

@Component({
  selector: 'app-hadith-review-page',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="back">
        <a routerLink="/hadith" aria-label="الرجوع إلى الأحاديث"><ng-icon name="lucideChevronRight" aria-hidden="true" /></a>
        <h1>مراجعة الحديث</h1>
      </div>
      @if (hadith(); as h) {
        @if (!store.saved()) {
          <p role="alert" class="warning">المتصفح لم يحفظ الحديث، وسيختفي عند إغلاق الصفحة. فعّل التخزين في المتصفح ثم أعد الإرسال.</p>
        }
        <div class="card">
          <p class="quote">«{{ h.text }}»</p>
          <dl>
            <dt>الراوي</dt><dd>{{ h.narrator }}</dd>
            <dt>المصدر</dt><dd>{{ h.source }}، رقم {{ digits(h.number) }}</dd>
            <dt>الدرجة</dt><dd>{{ h.grade }}</dd>
            <dt>التصنيف</dt><dd>{{ h.category }}</dd>
          </dl>
        </div>
        <fieldset>
          <legend>راجِع قبل النشر</legend>
          @for (c of checks; track c; let i = $index) {
            <label><input type="checkbox" [checked]="ticked()[i]" (change)="flip(i)">{{ c }}</label>
          }
        </fieldset>
        <p class="muted" id="hint" role="status">{{ ready() ? 'اكتملت المراجعة' : 'أكمل المراجعة لتفعيل النشر' }}</p>
        <div class="actions">
          <button type="button" class="btn primary" [disabled]="!ready()" aria-describedby="hint" (click)="publish()">نشر الحديث</button>
          <a class="btn" [routerLink]="['/hadith', h.id, 'edit']">إرجاع للتعديل</a>
        </div>
      } @else {
        <p>هذا الحديث غير موجود على هذا الجهاز.</p>
        <a class="btn" routerLink="/hadith">عرض الأحاديث</a>
      }
    </div>
  `,
  styles: `
    .page { max-width: 720px; display: flex; flex-direction: column; gap: 16px; }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 4px 20px; margin: 12px 0 0; }
    dt { color: var(--muted); }
    dd { margin: 0; font-weight: 500; }
    fieldset { margin: 8px 0 0; padding: 0; border: 0; }
    legend { padding: 0; font-weight: 600; font-size: 19px; }
    label { display: flex; align-items: center; gap: 12px; min-height: 54px; border-bottom: 1px solid var(--line); font-size: 17px; cursor: pointer; }
    input { width: 24px; height: 24px; margin: 0; accent-color: var(--teal); }
    .actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .warning { padding: 12px 16px; border-radius: 12px; background: var(--coral); color: var(--white); }
  `,
})
export class HadithReviewPage {
  readonly id = input.required<string>();
  protected readonly store = inject(HadithStore);
  private readonly router = inject(Router);
  protected readonly digits = toArabicDigits;
  protected readonly checks = CHECKS;
  protected readonly hadith = computed(() => this.store.find(this.id()));
  protected readonly ticked = signal(CHECKS.map(() => false));
  protected readonly ready = computed(() => this.ticked().every(Boolean));

  protected flip(index: number): void {
    this.ticked.update((all) => all.map((v, i) => (i === index ? !v : v)));
  }

  protected publish(): void {
    if (!this.ready()) return;
    this.store.publish(this.id());
    void this.router.navigate(['/hadith', this.id(), 'published'], { replaceUrl: true });
  }
}
