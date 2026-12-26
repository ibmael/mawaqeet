import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucideCalendarCheck, lucideCompass, lucideLibrary, lucideMessageSquareQuote, lucideMoonStar, lucideSettings, lucideSun } from '@ng-icons/lucide';

@Component({
  selector: 'app-main-nav',
  imports: [RouterLink, RouterLinkActive, NgIcon],
  providers: [provideIcons({ lucideSun, lucideMoonStar, lucideBookOpen, lucideMessageSquareQuote, lucideCompass, lucideCalendarCheck, lucideLibrary, lucideSettings })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="أقسام التطبيق">
      <span class="brand">مواقيت</span>
      @for (item of items; track item.path) {
        <a [routerLink]="item.path" [class.wide]="item.wide" routerLinkActive="active" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: item.path === '/' }">
          <ng-icon [name]="item.icon" size="22" aria-hidden="true" />{{ item.label }}
        </a>
      }
    </nav>
  `,
  styles: `
    :host { view-transition-name: main-nav; position: relative; z-index: 10; background: var(--bg); }
    nav { display: flex; align-items: center; gap: 2px; max-width: 1240px; min-height: 72px; margin-inline: auto; padding-inline: var(--gutter); }
    .brand { margin-inline-end: auto; font: 600 28px/1.4 var(--font-title); }
    a { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 13px; border-radius: 12px; color: var(--muted); font-weight: 500; text-decoration: none; transition: background-color 0.2s, color 0.2s; }
    a:hover { color: var(--accent); }
    a.active { color: var(--accent); background: var(--pale); font-weight: 700; }
    @media (min-width: 900px) and (max-width: 1140px) { a ng-icon { display: none; } }
    @media (max-width: 899px) {
      :host { position: static; }
      nav { position: fixed; z-index: 10; inset: auto 0 0; display: grid; grid-template-columns: repeat(5, 1fr); min-height: 76px; padding: 6px 8px 10px; background: var(--bg); border-top: 1px solid var(--line); }
      .brand, .wide { display: none; }
      a { flex-direction: column; justify-content: center; gap: 2px; padding: 4px 0; font-size: 13px; }
      a.active { background: none; }
    }
  `,
})
export class MainNav {
  /** Wide items join the bar on a computer; on a phone the settings page links to them. */
  protected readonly items = [
    { path: '/', label: 'الصلاة', icon: 'lucideSun' },
    { path: '/adhkar', label: 'الأذكار', icon: 'lucideMoonStar' },
    { path: '/quran', label: 'القرآن', icon: 'lucideBookOpen' },
    { path: '/hadith', label: 'الحديث', icon: 'lucideMessageSquareQuote' },
    { path: '/qibla', label: 'القبلة', icon: 'lucideCompass', wide: true },
    { path: '/prayers', label: 'صلواتي', icon: 'lucideCalendarCheck', wide: true },
    { path: '/khatma', label: 'الختمة', icon: 'lucideLibrary', wide: true },
    { path: '/settings', label: 'الإعدادات', icon: 'lucideSettings' },
  ];
}
