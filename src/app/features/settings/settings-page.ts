import { ChangeDetectionStrategy, Component, WritableSignal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarCheck, lucideCompass, lucideLibrary } from '@ng-icons/lucide';

import { Preferences, Theme } from '../../core/preferences';
import { SplashState } from '../../layout/splash/splash-state';
import { PlacePicker } from '../prayer/place-picker';
import { PrayerAlerts } from '../prayer/prayer-alerts';

@Component({
  selector: 'app-settings-page',
  imports: [RouterLink, NgIcon, PlacePicker],
  providers: [provideIcons({ lucideCompass, lucideCalendarCheck, lucideLibrary })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>الإعدادات</h1>
      <div class="tiles">
        @for (t of tiles; track t.path) {
          <a [routerLink]="t.path"><ng-icon [name]="t.icon" size="30" aria-hidden="true" />{{ t.label }}</a>
        }
      </div>
      <div class="layout">
        <section aria-labelledby="look">
          <h2 id="look">المظهر</h2>
          <div class="themes" role="group" aria-labelledby="look">
            @for (t of themes; track t.id) {
              <button type="button" (click)="setTheme(t.id)" [attr.aria-pressed]="t.id === preferences.theme()">{{ t.label }}</button>
            }
          </div>
          <div class="row"><span id="sound">صوت شاشة البداية والتنبيهات</span>
            <button type="button" class="switch" role="switch" aria-labelledby="sound" [attr.aria-checked]="preferences.sound()" (click)="flip(preferences.sound)"><i></i></button></div>
          <div class="row"><span>شاشة البداية</span><button type="button" class="btn small" (click)="splash.show()">عرضها الآن</button></div>
        </section>
        <section aria-labelledby="prayer">
          <h2 id="prayer">الصلاة</h2>
          <div class="row"><span>المدينة</span><app-place-picker /></div>
          <div class="row"><span id="adhan">تنبيه عند الأذان</span>
            <button type="button" class="switch" role="switch" aria-labelledby="adhan" [attr.aria-checked]="preferences.alertAtAdhan()" (click)="flipAlert(preferences.alertAtAdhan)"><i></i></button></div>
          <div class="row"><span id="before">تذكير قبل الصلاة بـ١٠ دقائق</span>
            <button type="button" class="switch" role="switch" aria-labelledby="before" [attr.aria-checked]="preferences.alertBefore()" (click)="flipAlert(preferences.alertBefore)"><i></i></button></div>
          <p class="muted">
            التنبيهات تعمل ما دامت الصفحة مفتوحة، حتى لو كنت في تبويب آخر.
            @if (alerts.denied()) { إشعارات المتصفح مغلقة لهذا الموقع، لذلك ستظهر التنبيهات داخل الصفحة فقط. }
          </p>
        </section>
      </div>
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 56px; margin-top: 20px; }
    h2 { font-size: 22px; margin-bottom: 8px; }
    .tiles { display: none; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 16px; }
    .tiles a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; height: 104px; border-radius: 16px; background: var(--pale); color: var(--text); font-weight: 600; text-decoration: none; }
    .tiles ng-icon { color: var(--accent); }
    .themes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 4px; margin-bottom: 8px; border-radius: 14px; background: var(--pale); }
    .themes button { min-height: 48px; border: 0; border-radius: 11px; background: none; font-weight: 600; }
    .themes button[aria-pressed='true'] { background: var(--primary); color: var(--white); }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px; border-bottom: 1px solid var(--line); }
    .small { min-height: 44px; font-size: 16px; }
    .switch { flex: none; position: relative; width: 56px; height: 44px; border: 0; background: none; }
    .switch::before { content: ''; position: absolute; inset: 6px 0; border-radius: 16px; background: #7683a6; transition: background-color 0.25s; }
    .switch i { position: absolute; top: 10px; right: 4px; width: 24px; height: 24px; border-radius: 50%; background: var(--white); transition: transform 0.25s; }
    .switch[aria-checked='true']::before { background: var(--teal); }
    .switch[aria-checked='true'] i { transform: translateX(-24px); }
    section > .muted { margin-top: 12px; font-size: 15px; }
    @media (max-width: 899px) { .tiles { display: grid; } .layout { grid-template-columns: 1fr; } }
  `,
})
export class SettingsPage {
  protected readonly preferences = inject(Preferences);
  protected readonly alerts = inject(PrayerAlerts);
  protected readonly splash = inject(SplashState);

  protected readonly themes: { id: Theme; label: string }[] = [
    { id: 'light', label: 'فاتح' }, { id: 'dark', label: 'داكن' }, { id: 'auto', label: 'حسب الجهاز' },
  ];
  protected readonly tiles = [
    { path: '/qibla', label: 'القبلة', icon: 'lucideCompass' },
    { path: '/prayers', label: 'صلواتي', icon: 'lucideCalendarCheck' },
    { path: '/khatma', label: 'الختمة', icon: 'lucideLibrary' },
  ];

  protected setTheme(theme: Theme): void {
    const apply = () => {
      this.preferences.theme.set(theme);
      // The transition photographs the page right after this, before the effect would run.
      document.documentElement.dataset['theme'] = this.preferences.dark() ? 'dark' : 'light';
    };
    if ('startViewTransition' in document) document.startViewTransition(apply);
    else apply();
  }

  protected flip(preference: WritableSignal<boolean>): void {
    preference.update((on) => !on);
  }

  protected flipAlert(preference: WritableSignal<boolean>): void {
    this.flip(preference);
    if (preference()) void this.alerts.askPermission();
  }
}
