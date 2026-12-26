import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

import { toArabicDigits } from '../../core/arabic';
import { ADHKAR, AdhkarSetId } from './adhkar.data';

const RING = 2 * Math.PI * 96;

@Component({
  selector: 'app-adhkar-page',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './adhkar-page.html',
  styleUrl: './adhkar-page.css',
})
export class AdhkarPage {
  protected readonly sets = ADHKAR;
  protected readonly ring = RING;
  protected readonly digits = toArabicDigits;

  protected readonly setId = signal<AdhkarSetId>(new Date().getHours() < 12 ? 'morning' : 'evening');
  protected readonly index = signal(0);
  protected readonly count = signal(0);

  protected readonly set = computed(() => ADHKAR.find((s) => s.id === this.setId())!);
  /** Undefined once the whole set is finished. */
  protected readonly dhikr = computed(() => this.set().items.at(this.index()));
  protected readonly offset = computed(() => RING * (1 - this.count() / (this.dhikr()?.count ?? 1)));

  protected choose(id: AdhkarSetId): void {
    this.setId.set(id);
    this.go(0);
  }

  protected tap(): void {
    const dhikr = this.dhikr();
    if (!dhikr) return;
    if (this.count() + 1 >= dhikr.count) this.go(this.index() + 1);
    else this.count.update((c) => c + 1);
  }

  protected go(index: number): void {
    this.index.set(Math.max(0, index));
    this.count.set(0);
  }
}
