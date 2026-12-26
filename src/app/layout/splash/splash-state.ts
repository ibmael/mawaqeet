import { Injectable, signal } from '@angular/core';

const KEY = 'mawaqeet.opened';

function firstOpen(): boolean {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, '1');
    return true;
  } catch {
    return true;
  }
}

/** The splash opens each visit once; reloading a page does not repeat it. */
@Injectable({ providedIn: 'root' })
export class SplashState {
  readonly visible = signal(firstOpen());

  show(): void {
    this.visible.set(true);
  }

  hide(): void {
    this.visible.set(false);
  }
}
