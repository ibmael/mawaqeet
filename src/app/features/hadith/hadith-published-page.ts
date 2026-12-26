import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

import { toArabicDigits } from '../../core/arabic';
import { HadithStore } from './hadith-store';

@Component({
  selector: 'app-hadith-published-page',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucideCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      @if (hadith(); as h) {
        <span class="tick"><ng-icon name="lucideCheck" size="40" aria-hidden="true" /></span>
        <h1>نُشر الحديث</h1>
        <p>يظهر الآن في قسم {{ h.category }}.</p>
        <div class="card">
          <p class="quote">«{{ h.text }}»</p>
          <p class="muted">عن {{ h.narrator }}، {{ h.source }} {{ digits(h.number) }}</p>
        </div>
      } @else {
        <h1>هذا الحديث غير منشور</h1>
      }
      <div class="actions">
        <a class="btn first" routerLink="/hadith">عرض الأحاديث</a>
        <a class="btn second" routerLink="/hadith/add">إضافة حديث آخر</a>
      </div>
    </div>
  `,
  styles: `
    :host { flex: 1; background: var(--band); color: var(--white); }
    .page { max-width: 720px; padding-top: 48px; display: flex; flex-direction: column; gap: 12px; }
    .tick { width: 72px; height: 72px; display: grid; place-items: center; border-radius: 50%; animation: pop 0.5s ease-out; background: var(--white); color: var(--teal); }
    h1 { font-size: 38px; }
    .card .muted { color: #4f5b7c; }
    .card { background: var(--white); color: var(--ink); }
    .actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-top: 12px; }
    .first, .first:hover { background: var(--white); color: var(--ink); }
    .second, .second:hover { background: var(--teal-deep); color: var(--white); }
  `,
})
export class HadithPublishedPage {
  readonly id = input.required<string>();
  private readonly store = inject(HadithStore);
  protected readonly digits = toArabicDigits;
  protected readonly hadith = computed(() => {
    const hadith = this.store.find(this.id());
    return hadith?.status === 'published' ? hadith : undefined;
  });
}
