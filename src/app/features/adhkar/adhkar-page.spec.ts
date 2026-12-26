import { TestBed } from '@angular/core/testing';

import { AdhkarPage } from './adhkar-page';
import { ADHKAR } from './adhkar.data';

describe('AdhkarPage', () => {
  it('counts through a whole set and finishes', async () => {
    const fixture = TestBed.createComponent(AdhkarPage);
    const page = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    page.querySelectorAll<HTMLButtonElement>('.chip')[2].click();
    await fixture.whenStable();
    const taps = ADHKAR[2].items.reduce((sum, d) => sum + d.count, 0);
    for (let i = 0; i < taps; i++) {
      expect(page.querySelector('.finished')).toBeNull();
      page.querySelector<HTMLButtonElement>('.tap')!.click();
      await fixture.whenStable();
    }
    expect(page.querySelector('.finished')).not.toBeNull();
  });
});
