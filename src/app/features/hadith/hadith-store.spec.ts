import { TestBed } from '@angular/core/testing';

import { HadithStore } from './hadith-store';

const draft = { text: 'نص تجريبي', narrator: 'راوٍ', source: 'مصدر', number: '1', grade: 'صحيح', category: 'الإيمان' };

describe('HadithStore', () => {
  beforeEach(() => localStorage.clear());

  it('hides a hadith until it is published', () => {
    const store = TestBed.inject(HadithStore);
    const id = store.submit(draft);
    expect(store.published().some((h) => h.id === id)).toBe(false);
    store.publish(id);
    expect(store.published()[0].id).toBe(id);
    expect(store.pending()).toEqual([]);
  });

  it('sends an edited hadith back to review', () => {
    const store = TestBed.inject(HadithStore);
    const id = store.submit(draft);
    store.publish(id);
    store.revise(id, { ...draft, text: 'نص معدل' });
    expect(store.find(id)).toMatchObject({ status: 'pending', text: 'نص معدل' });
  });

  it('keeps hadiths between visits', () => {
    const id = TestBed.inject(HadithStore).submit(draft);
    TestBed.resetTestingModule();
    expect(TestBed.inject(HadithStore).find(id)).toBeTruthy();
  });

  it('starts empty when stored data is damaged', () => {
    localStorage.setItem('mawaqeet.hadiths', '{"broken":true}');
    expect(TestBed.inject(HadithStore).pending()).toEqual([]);
  });
});
