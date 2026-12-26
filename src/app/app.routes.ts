import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: 'مواقيت الصلاة', loadComponent: () => import('./features/prayer/prayer-page').then((m) => m.PrayerPage) },
  { path: 'adhkar', title: 'الأذكار | مواقيت', loadComponent: () => import('./features/adhkar/adhkar-page').then((m) => m.AdhkarPage) },
  { path: 'quran', title: 'القرآن الكريم | مواقيت', loadComponent: () => import('./features/quran/quran-page').then((m) => m.QuranPage) },
  { path: 'quran/:id', title: 'الاستماع | مواقيت', loadComponent: () => import('./features/quran/player-page').then((m) => m.PlayerPage) },
  { path: 'hadith', title: 'الأحاديث | مواقيت', loadComponent: () => import('./features/hadith/hadith-page').then((m) => m.HadithPage) },
  { path: 'hadith/add', title: 'إضافة حديث | مواقيت', loadComponent: () => import('./features/hadith/hadith-form-page').then((m) => m.HadithFormPage) },
  { path: 'hadith/:id/edit', title: 'تعديل حديث | مواقيت', loadComponent: () => import('./features/hadith/hadith-form-page').then((m) => m.HadithFormPage) },
  { path: 'hadith/:id/review', title: 'مراجعة حديث | مواقيت', loadComponent: () => import('./features/hadith/hadith-review-page').then((m) => m.HadithReviewPage) },
  { path: 'hadith/:id/published', title: 'نُشر الحديث | مواقيت', loadComponent: () => import('./features/hadith/hadith-published-page').then((m) => m.HadithPublishedPage) },
  { path: 'qibla', title: 'القبلة | مواقيت', loadComponent: () => import('./features/qibla/qibla-page').then((m) => m.QiblaPage) },
  { path: 'prayers', title: 'صلواتي | مواقيت', loadComponent: () => import('./features/prayer-log/prayer-log-page').then((m) => m.PrayerLogPage) },
  { path: 'khatma', title: 'ختمة القرآن | مواقيت', loadComponent: () => import('./features/khatma/khatma-page').then((m) => m.KhatmaPage) },
  { path: 'settings', title: 'الإعدادات | مواقيت', loadComponent: () => import('./features/settings/settings-page').then((m) => m.SettingsPage) },
  { path: '**', redirectTo: '' },
];
