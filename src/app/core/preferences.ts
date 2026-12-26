import { Injectable, computed, effect, signal } from '@angular/core';

import { readStored, writeStored } from './storage';

export type Theme = 'light' | 'dark' | 'auto';

interface Saved {
  theme: Theme;
  sound: boolean;
  alertAtAdhan: boolean;
  alertBefore: boolean;
}

/** index.html reads the same key before the app starts. */
const KEY = 'mawaqeet.preferences';

@Injectable({ providedIn: 'root' })
export class Preferences {
  private readonly saved = readStored<Partial<Saved> | null>(KEY, null) ?? {};
  private readonly systemDark = signal(false);

  readonly theme = signal<Theme>(this.saved.theme === 'light' || this.saved.theme === 'dark' ? this.saved.theme : 'auto');
  readonly sound = signal(this.saved.sound !== false);
  readonly alertAtAdhan = signal(this.saved.alertAtAdhan === true);
  readonly alertBefore = signal(this.saved.alertBefore === true);
  readonly dark = computed(() => this.theme() === 'dark' || (this.theme() === 'auto' && this.systemDark()));

  constructor() {
    const system = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
    if (system) {
      this.systemDark.set(system.matches);
      system.addEventListener('change', (e) => this.systemDark.set(e.matches));
    }
    effect(() => {
      document.documentElement.dataset['theme'] = this.dark() ? 'dark' : 'light';
    });
    effect(() =>
      void writeStored(KEY, {
        theme: this.theme(), sound: this.sound(), alertAtAdhan: this.alertAtAdhan(), alertBefore: this.alertBefore(),
      } satisfies Saved),
    );
  }
}
