import { TestBed } from '@angular/core/testing';

import { Chime } from '../../core/chime';
import { Splash } from './splash';

describe('Splash', () => {
  const chime = { blocked: true, opening: vi.fn(), alert: vi.fn(), unlock: vi.fn(async () => void (chime.blocked = false)) };

  beforeEach(() => {
    localStorage.clear();
    chime.blocked = true;
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: Chime, useValue: chime }] });
  });

  it('offers the sound when the browser blocks it, then plays on click', async () => {
    const fixture = TestBed.createComponent(Splash);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const buttons = () => [...page.querySelectorAll('button')].map((b) => b.textContent?.trim());
    expect(buttons()).toEqual(['تشغيل بالصوت', 'دخول']);
    chime.opening.mockClear();
    page.querySelector('button')!.click();
    await fixture.whenStable();
    expect(chime.unlock).toHaveBeenCalled();
    expect(chime.opening).toHaveBeenCalledTimes(1);
    expect(buttons()).toEqual(['دخول']);
  });

  it('closes when the person enters', async () => {
    const fixture = TestBed.createComponent(Splash);
    const finished = vi.fn();
    fixture.componentInstance.finished.subscribe(finished);
    await fixture.whenStable();
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].at(-1)!.click();
    expect(finished).toHaveBeenCalledTimes(1);
  });
});
