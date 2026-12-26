import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';

describe('App', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
  });

  async function open(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('links to every section', async () => {
    const links = [...(await open()).querySelectorAll('nav a')].map((a) => a.textContent?.trim());
    expect(links).toEqual(['الصلاة', 'الأذكار', 'القرآن', 'الحديث', 'القبلة', 'صلواتي', 'الختمة', 'الإعدادات']);
  });

  it('shows the splash once per visit', async () => {
    expect((await open()).querySelector('app-splash')).not.toBeNull();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
    expect((await open()).querySelector('app-splash')).toBeNull();
  });
});
