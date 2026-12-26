import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight, lucidePause, lucidePlay, lucideSkipBack, lucideSkipForward } from '@ng-icons/lucide';

import { toArabicDigits } from '../../core/arabic';
import { opensWithBasmala, parseSurah, surahTextUrl } from './quran-text';
import { RECITERS, RecitationPlayer } from './recitation-player';
import { SURAHS } from './surahs.data';

@Component({
  selector: 'app-player-page',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ lucideChevronRight, lucidePlay, lucidePause, lucideSkipBack, lucideSkipForward })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './player-page.html',
  styleUrl: './player-page.css',
})
export class PlayerPage {
  readonly id = input.required<string>();
  /** Where to start, from ?ayah= in the link. */
  readonly ayah = input<string>();

  protected readonly player = inject(RecitationPlayer);
  protected readonly reciters = RECITERS;
  protected readonly digits = toArabicDigits;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly surah = computed(() => SURAHS.find((s) => s.id === Number(this.id())));
  protected readonly text = httpResource(
    () => {
      const surah = this.surah();
      return surah && surahTextUrl(surah.id);
    },
    { parse: (response) => parseSurah(Number(this.id()), response) },
  );
  protected readonly basmala = computed(() => opensWithBasmala(this.surah()?.id ?? 1));
  /** The player may be on another surah while this one is only being read. */
  protected readonly loaded = computed(() => !!this.surah() && this.player.surah()?.id === this.surah()!.id);
  protected readonly current = computed(() => (this.loaded() ? this.player.ayah() : 0));
  protected readonly playing = computed(() => this.loaded() && this.player.playing());

  protected readonly startAt = computed(() => {
    const ayah = Number(this.ayah());
    return Number.isInteger(ayah) && ayah >= 1 && ayah <= (this.surah()?.ayahs ?? 0) ? ayah : 1;
  });

  constructor() {
    afterRenderEffect(() => {
      const ayah = this.current() || this.startAt();
      if ((ayah === 1 && !this.current()) || !this.text.hasValue()) return;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const show = (behavior: ScrollBehavior) =>
        this.host.nativeElement.querySelector(`[data-ayah="${ayah}"]`)?.scrollIntoView({ block: 'center', behavior });
      if (this.current()) {
        show(calm ? 'auto' : 'smooth');
        return;
      }
      // Opening at an ayah: the Quran font changes line heights, so wait for it.
      show('auto');
      void document.fonts.ready.then(() => show('auto'));
    });
  }

  protected toggle(): void {
    if (this.loaded()) this.player.toggle();
    else this.player.play(this.surah()!.id, this.startAt());
  }
}
