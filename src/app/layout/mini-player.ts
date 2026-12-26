import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePause, lucidePlay, lucideX } from '@ng-icons/lucide';
import { filter, map } from 'rxjs';

import { RecitationPlayer } from '../features/quran/recitation-player';
import { toArabicDigits } from '../core/arabic';

/** Keeps the recitation reachable while the person moves between sections. */
@Component({
  selector: 'app-mini-player',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucidePlay, lucidePause, lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible(); as surah) {
      <section aria-label="التلاوة الحالية">
        <a [routerLink]="['/quran', surah.id]">سورة {{ surah.name }}، الآية {{ ayah() }}</a>
        <button type="button" (click)="player.toggle()" [attr.aria-label]="player.playing() ? 'إيقاف مؤقت' : 'تشغيل'">
          <ng-icon [name]="player.playing() ? 'lucidePause' : 'lucidePlay'" size="22" aria-hidden="true" />
        </button>
        <button type="button" (click)="player.stop()" aria-label="إغلاق التلاوة"><ng-icon name="lucideX" size="22" aria-hidden="true" /></button>
      </section>
    }
  `,
  styles: `
    :host { position: sticky; bottom: 0; z-index: 5; }
    section { animation: appear 0.3s ease-out; display: flex; align-items: center; gap: 4px; min-height: 60px; padding: 4px max(var(--gutter), calc((100% - var(--page)) / 2 + var(--gutter))); background: var(--primary); color: var(--white); }
    a { flex: 1; min-width: 0; padding: 10px 0; color: inherit; font-weight: 600; text-decoration: none; }
    button { width: 44px; height: 44px; display: grid; place-items: center; border: 0; background: none; color: inherit; }
    @media (max-width: 899px) { :host { bottom: 76px; } }
  `,
})
export class MiniPlayer {
  protected readonly player = inject(RecitationPlayer);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map((e) => e.urlAfterRedirects)),
    { initialValue: this.router.url },
  );
  protected readonly visible = computed(() => (/^\/quran\/\d+/.test(this.url()) ? null : this.player.surah()));
  protected readonly ayah = computed(() => toArabicDigits(this.player.ayah()));
}
