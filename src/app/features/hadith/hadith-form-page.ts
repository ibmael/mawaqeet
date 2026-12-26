import { ChangeDetectionStrategy, Component, OnInit, inject, input } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';

import { toLatinDigits } from '../../core/arabic';
import { HadithStore } from './hadith-store';
import { CATEGORIES, GRADES } from './hadith.data';

const required = [Validators.required, Validators.pattern(/\S/)];

@Component({
  selector: 'app-hadith-form-page',
  imports: [ReactiveFormsModule, RouterLink, NgIcon],
  providers: [provideIcons({ lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hadith-form-page.html',
  styleUrl: './hadith-form-page.css',
})
export class HadithFormPage implements OnInit {
  /** Present when correcting a hadith that was sent back. */
  readonly id = input<string>();

  private readonly store = inject(HadithStore);
  private readonly router = inject(Router);
  protected readonly grades = GRADES;
  protected readonly categories = CATEGORIES;
  protected readonly form = inject(NonNullableFormBuilder).group({
    text: ['', required],
    narrator: ['', required],
    source: ['', required],
    number: ['', [Validators.required, Validators.pattern(/^\s*[0-9٠-٩]+\s*$/)]],
    grade: ['', Validators.required],
    category: ['', Validators.required],
  });

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;
    const hadith = this.store.find(id);
    if (hadith) this.form.patchValue(hadith);
    else void this.router.navigate(['/hadith'], { replaceUrl: true });
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected submit(form: HTMLFormElement): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      form.querySelector<HTMLElement>('.ng-invalid')?.focus();
      return;
    }
    const value = this.form.getRawValue();
    const draft = {
      ...value,
      text: value.text.trim().replace(/^«|»$/g, '').trim(),
      narrator: value.narrator.trim().replace(/^عن\s+/, ''),
      source: value.source.trim(),
      number: toLatinDigits(value.number.trim()),
    };
    const existing = this.id();
    if (existing) this.store.revise(existing, draft);
    void this.router.navigate(['/hadith', existing ?? this.store.submit(draft), 'review']);
  }
}
