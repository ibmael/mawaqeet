import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, output, signal, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideVolume2 } from '@ng-icons/lucide';

import { Chime } from '../../core/chime';
import { Preferences } from '../../core/preferences';

const DURATION = 3400;

@Component({
  selector: 'app-splash',
  imports: [NgIcon],
  providers: [provideIcons({ lucideVolume2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './splash.html',
  styleUrl: './splash.css',
  host: { '(keydown.escape)': 'finished.emit()' },
})
export class Splash {
  readonly finished = output<void>();

  private readonly chime = inject(Chime);
  private readonly preferences = inject(Preferences);
  private readonly skip = viewChild.required<ElementRef<HTMLButtonElement>>('skip');
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Changing the key draws the star again. */
  protected readonly run = signal(0);
  protected readonly offerSound = signal(false);

  constructor() {
    afterNextRender(() => {
      this.skip().nativeElement.focus({ preventScroll: true });
      this.offerSound.set(this.preferences.sound() && this.chime.blocked);
      this.play();
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async withSound(): Promise<void> {
    clearTimeout(this.timer);
    await this.chime.unlock();
    this.offerSound.set(false);
    this.run.update((n) => n + 1);
    this.play();
  }

  private play(): void {
    if (this.preferences.sound()) this.chime.opening();
    this.timer = setTimeout(() => this.finished.emit(), DURATION);
  }
}
