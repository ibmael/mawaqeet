import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Preferences } from './core/preferences';
import { PrayerAlerts } from './features/prayer/prayer-alerts';
import { MainNav } from './layout/main-nav';
import { MiniPlayer } from './layout/mini-player';
import { Splash } from './layout/splash/splash';
import { SplashState } from './layout/splash/splash-state';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MainNav, MiniPlayer, Splash],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (splash.visible()) {
      <app-splash animate.leave="leaving" (finished)="splash.hide()" />
    }
    <div class="app" [inert]="splash.visible()">
      <app-main-nav />
      @if (alerts.current(); as alert) {
        <div class="alert" role="alert">
          <p>{{ alert.text }}</p>
          <button type="button" class="btn" (click)="alerts.current.set(null)">إغلاق</button>
        </div>
      }
      <main><router-outlet /></main>
      <app-mini-player />
    </div>
  `,
  styles: `
    .app { display: flex; flex-direction: column; min-height: 100dvh; }
    main { flex: 1; display: flex; flex-direction: column; }
    .leaving { position: fixed; inset: 0; z-index: 100; animation: leave 0.45s ease-in forwards; }
    @keyframes leave { to { opacity: 0; } }
    .alert { display: flex; align-items: center; justify-content: center; gap: 20px; padding: 10px var(--gutter); background: var(--sun); color: var(--ink); font-size: 18px; font-weight: 600; animation: appear 0.35s ease-out; }
    .alert .btn { min-height: 44px; background: var(--ink); color: var(--white); }
    @media (max-width: 899px) { .app { padding-bottom: 76px; } }
  `,
})
export class App {
  protected readonly splash = inject(SplashState);
  protected readonly alerts = inject(PrayerAlerts);
  /** Created here so the theme applies on every page. */
  protected readonly preferences = inject(Preferences);

  constructor() {
    this.alerts.start();
    inject(DestroyRef).onDestroy(() => this.alerts.stop());
  }
}
