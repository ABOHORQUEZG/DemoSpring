import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
  <div class="max-w-xl mx-auto">
    <div class="space-y-2 text-center">
      <div class="badge mx-auto w-fit">{{ 'AUTH.CHANGE_PASSWORD.BADGE' | translate }}</div>
      <h1 class="text-3xl font-semibold tracking-tight">{{ 'AUTH.CHANGE_PASSWORD.TITLE' | translate }}</h1>
      <p class="text-slate-400">{{ 'AUTH.CHANGE_PASSWORD.DESC' | translate }}</p>
    </div>

    <div class="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-soft">
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label class="text-xs text-slate-300">{{ 'AUTH.CHANGE_PASSWORD.NEW_PASSWORD' | translate }}</label>
          <input class="input mt-2" type="password" formControlName="newPassword" />
        </div>

        <div>
          <label class="text-xs text-slate-300">{{ 'AUTH.CHANGE_PASSWORD.CONFIRM' | translate }}</label>
          <input class="input mt-2" type="password" formControlName="confirm" />
        </div>

        <div *ngIf="form.errors?.['mismatch']" class="text-xs text-slate-400">{{ 'AUTH.CHANGE_PASSWORD.MISMATCH' | translate }}</div>

        <div *ngIf="msg()" class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100">
          {{ msg() }}
        </div>

        <div *ngIf="error()" class="rounded-2xl border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {{ error() }}
        </div>

        <button class="btn-primary w-full" type="submit" [disabled]="form.invalid || loading()">
          <span *ngIf="!loading()">{{ 'AUTH.CHANGE_PASSWORD.UPDATE' | translate }}</span>
          <span *ngIf="loading()">{{ 'AUTH.CHANGE_PASSWORD.UPDATING' | translate }}</span>
        </button>

        <div class="text-sm text-slate-400 flex justify-between">
          <a routerLink="/catalog" class="hover:text-slate-200 transition">{{ 'AUTH.CHANGE_PASSWORD.GO_CATALOG' | translate }}</a>
          <a routerLink="/login" class="hover:text-slate-200 transition">{{ 'AUTH.CHANGE_PASSWORD.GO_LOGIN' | translate }}</a>
        </div>
      </form>
    </div>
  </div>
  `
})
export class ChangePasswordComponent {
  loading = signal(false);
  msg = signal<string | null>(null);
  error = signal<string | null>(null);

  form = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    confirm: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]]
  }, { validators: [matchPasswords('newPassword', 'confirm')] });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  onSubmit() {
    this.msg.set(null);
    this.error.set(null);
    if (this.form.invalid) return;

    this.loading.set(true);
    const payload = {
      newPassword: this.form.value.newPassword ?? ''
    };

    this.auth.changePassword(payload).subscribe({
      next: (res: { message: string }) => {
        this.loading.set(false);
        this.msg.set(res.message ?? 'Contraseña actualizada.');
        setTimeout(() => this.router.navigate(['/catalog']), 700);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'No se pudo cambiar la contraseña.');
      }
    });
  }
}

function matchPasswords(a: string, b: string) {
  return (group: AbstractControl): ValidationErrors | null => {
    const av = group.get(a)?.value;
    const bv = group.get(b)?.value;
    if (!av || !bv) return null;
    return av === bv ? null : { mismatch: true };
  };
}