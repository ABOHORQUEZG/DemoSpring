import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
  <div class="max-w-xl mx-auto">
    <div class="space-y-2 text-center">
      <div class="badge mx-auto w-fit">{{ 'AUTH.FORGOT_PAGE.BADGE' | translate }}</div>
      <h1 class="text-3xl font-semibold tracking-tight">{{ 'AUTH.FORGOT_PAGE.TITLE' | translate }}</h1>
      <p class="text-slate-400">
        {{ 'AUTH.FORGOT_PAGE.DESC' | translate }}
      </p>
    </div>

    <div class="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-soft">
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label class="text-xs text-slate-300">{{ 'AUTH.FORGOT_PAGE.EMAIL_LABEL' | translate }}</label>
          <input class="input mt-2" type="email" formControlName="email" placeholder="{{ 'AUTH.FORGOT_PAGE.EMAIL_PLACEHOLDER' | translate }}" />
        </div>

        <div *ngIf="msg()" class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100">
          {{ msg() }}
        </div>

        <div *ngIf="error()" class="rounded-2xl border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {{ error() }}
        </div>

        <button class="btn-primary w-full" type="submit" [disabled]="form.invalid || loading()">
          <span *ngIf="!loading()">{{ 'AUTH.FORGOT_PAGE.SEND' | translate }}</span>
          <span *ngIf="loading()">{{ 'AUTH.FORGOT_PAGE.SENDING' | translate }}</span>
        </button>

        <div class="text-sm text-slate-400 flex justify-between">
          <a routerLink="/login" class="hover:text-slate-200 transition">{{ 'AUTH.FORGOT_PAGE.BACK_LOGIN' | translate }}</a>
          <a routerLink="/catalog" class="hover:text-slate-200 transition">{{ 'AUTH.FORGOT_PAGE.GO_CATALOG' | translate }}</a>
        </div>
      </form>
    </div>
  </div>
  `
})
export class ForgotPasswordComponent {
  loading = signal(false);
  msg = signal<string | null>(null);
  error = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]]
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private t: TranslateService) {}

  onSubmit() {
    this.msg.set(null);
    this.error.set(null);
    if (this.form.invalid) return;

    this.loading.set(true);
    const payload = { email: this.form.value.email ?? '' };

    this.auth.forgotPassword(payload).subscribe({
      next: (res: { message: string }) => {
        this.loading.set(false);
        this.msg.set(res.message ?? 'Si el correo existe, se enviaron instrucciones.');
      },
      error: (err: any) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'No se pudo procesar la solicitud.');
      }
    });
  }
}