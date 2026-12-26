import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlay, lucideSearch } from '@ng-icons/lucide';

import { countLabel, normalizeArabic, toArabicDigits } from '../../core/arabic';
import { RECITERS, RecitationPlayer } from './recitation-player';
import { SURAHS } from './surahs.data';

const ROWS = SURAHS.map((s) => ({
  ...s,
  number: toArabicDigits(s.id),
  key: normalizeArabic(s.name),
  meta: `${s.meccan ? 'مكية' : 'مدنية'}، ${countLabel(s.ayahs, 'آية', 'آيتان', 'آيات', 'آية')}`,
}));

@Component({
  selector: 'app-quran-page',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucidePlay, lucideSearch })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>القرآن الكريم</h1>
      <div class="tools">
        <label class="search">
          <ng-icon name="lucideSearch" size="22" aria-hidden="true" />
          <input type="search" aria-label="ابحث عن سورة" placeholder="ابحث عن سورة" #q (input)="query.set(q.value)" />
        </label>
        <div class="chips" role="group" aria-label="القارئ">
          @for (r of reciters; track r.id) {
            <button type="button" class="chip" (click)="player.chooseReciter(r.id)" [attr.aria-pressed]="r === player.reciter()">{{ r.name }}</button>
          }
        </div>
      </div>
      <ul>
        @for (s of results(); track s.id) {
          <li>
            <span class="number">{{ s.number }}</span>
            <a [routerLink]="['/quran', s.id]"><strong>{{ s.name }}</strong><small class="muted">{{ s.meta }}</small></a>
            <a class="play" [routerLink]="['/quran', s.id]" (click)="player.play(s.id)" [attr.aria-label]="'تشغيل سورة ' + s.name">
              <ng-icon name="lucidePlay" size="20" aria-hidden="true" />
            </a>
          </li>
        } @empty {
          <li class="none">لا توجد سورة بهذا الاسم. جرّب كتابة جزء من الاسم.</li>
        }
      </ul>
    </div>
  `,
  styles: `
    .tools { display: flex; flex-wrap: wrap; gap: 16px; margin: 16px 0; }
    .search { flex: 1 1 280px; min-width: 0; display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 14px; border-radius: 12px; background: var(--pale); color: var(--muted); }
    .search:focus-within { outline: 3px solid #e39a2d; }
    .search input { flex: 1; width: 100%; min-width: 0; min-height: 44px; border: 0; background: none; color: var(--text); outline: 0; }
    .search input::placeholder { color: var(--muted); }
    ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); column-gap: 32px; margin: 0; padding: 0; list-style: none; }
    li { display: flex; align-items: center; gap: 12px; min-height: 76px; border-bottom: 1px solid var(--line); }
    li.none { grid-column: 1 / -1; border: 0; }
    .number { width: 34px; color: var(--accent-alt); font: 500 18px var(--font-title); }
    a { flex: 1; display: flex; flex-direction: column; padding: 8px 0; color: var(--text); text-decoration: none; }
    a strong { font: 700 23px/1.5 var(--font-text); }
    a small { font-size: 14px; line-height: 1.4; }
    a:hover strong { color: var(--accent-alt); }
    a.play { flex: none; width: 44px; height: 44px; align-items: center; justify-content: center; padding: 0; border-radius: 50%; background: var(--pale); color: var(--accent); }
    a.play:hover { background: var(--primary); color: var(--white); }
  `,
})
export class QuranPage {
  protected readonly player = inject(RecitationPlayer);
  protected readonly reciters = RECITERS;
  protected readonly query = signal('');
  protected readonly results = computed(() => {
    const key = normalizeArabic(this.query()).replace(/^سوره\s+/, '');
    return ROWS.filter((s) => s.key.includes(key));
  });
}
