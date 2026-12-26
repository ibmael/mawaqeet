import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLocateFixed } from '@ng-icons/lucide';

import { CITIES } from './cities.data';
import { LocationStore } from './location';

@Component({
  selector: 'app-place-picker',
  imports: [NgIcon],
  providers: [provideIcons({ lucideLocateFixed })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <select aria-label="المدينة" (change)="location.chooseCity(city.value)" #city>
        @if (location.place().id === 'device') {
          <option value="device" selected>{{ location.place().name }}</option>
        }
        @for (c of cities; track c.id) {
          <option [value]="c.id" [selected]="c.id === location.place().id">{{ c.name }}</option>
        }
      </select>
      <button type="button" (click)="location.useDevice()" [disabled]="location.locating()" aria-label="استخدام موقعي الحالي">
        <ng-icon name="lucideLocateFixed" size="22" aria-hidden="true" />
      </button>
    </div>
    @if (location.error()) { <p role="alert">{{ location.error() }}</p> }
  `,
  styles: `
    div { display: flex; align-items: center; gap: 4px; }
    select { min-height: 44px; max-width: 200px; padding: 0 8px; border: 0; border-radius: 10px; background: transparent; color: inherit; font-weight: 600; }
    option { color: var(--text); background: var(--bg); }
    button { width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 10px; background: none; color: inherit; }
    button:hover, select:hover { background: rgb(0 0 0 / 0.15); }
    button:disabled { opacity: 0.6; cursor: progress; }
    p { margin-top: 8px; max-width: 46ch; padding: 10px 14px; border-radius: 10px; background: var(--white); color: var(--ink); }
  `,
})
export class PlacePicker {
  protected readonly location = inject(LocationStore);
  protected readonly cities = CITIES;
}
