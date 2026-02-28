import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
    <div class="grid lg:grid-cols-2 gap-8 items-start">
      <section class="space-y-6">
        <div class="space-y-2">
          <div class="badge">RF1 • Login JWT</div>
          <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight">{{ 'AUTH.LOGIN.TITLE' | translate }}</h1>
          <p class="text-zinc-400 max-w-xl">
            {{ 'AUTH.LOGIN.SUBTITLE' | translate }}
          </p>
        </div>

        <div class="rounded-3xl border border-zinc-800/70 bg-zinc-900/40 p-6 shadow-soft">
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="text-xs text-zinc-400">{{ 'AUTH.LOGIN.EMAIL' | translate }}</label>
              <input class="input mt-2" type="email" placeholder="{{ 'AUTH.LOGIN.EMAIL_PLACEHOLDER' | translate }}" formControlName="email" />
            </div>

            <div>
              <label class="text-xs text-zinc-400">{{ 'AUTH.LOGIN.PASSWORD' | translate }}</label>
              <input class="input mt-2" type="password" placeholder="••••••••" formControlName="password" />
            </div>

            <div *ngIf="error()" class="rounded-2xl border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-200">
              {{ error() }}
            </div>

            <button class="btn-primary w-full" type="submit" [disabled]="form.invalid || loading()">
              <span *ngIf="!loading(); else spinner">{{ 'AUTH.LOGIN.BUTTON' | translate }}</span>
              <ng-template #spinner>{{ 'AUTH.LOGIN.PROCESSING' | translate }}</ng-template>
            </button>

            <div class="flex items-center justify-between text-sm text-zinc-400">
              <button type="button" class="hover:text-zinc-200 transition" (click)="openForgot()">
                {{ 'AUTH.LOGIN.FORGOT' | translate }}
              </button>
              <a routerLink="/register" class="hover:text-zinc-200 transition">{{ 'AUTH.LOGIN.CREATE_ACCOUNT' | translate }}</a>
            </div>
          </form>
        </div>
      </section>

      <section class="relative overflow-hidden rounded-3xl border border-zinc-800/60 bg-gradient-to-br from-zinc-900/60 to-zinc-950 p-8 shadow-soft">
        <div class="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"></div>
        <div class="absolute -bottom-20 -left-24 h-72 w-72 rounded-full bg-white/5 blur-3xl"></div>

        <div class="relative space-y-4">
          <div class="text-sm text-zinc-400">{{ 'LOGIN_RIGHT.TIP' | translate }}</div>
          <h2 class="text-2xl font-semibold">{{ 'LOGIN_RIGHT.DEMO_TITLE' | translate }}</h2>
          <p class="text-zinc-400">
            {{ 'LOGIN_RIGHT.DEMO_DESC' | translate }}
          </p>
          <div class="grid gap-2 text-sm text-zinc-300">
            <div class="badge w-fit">API: {{ apiUrl }}</div>
            <div class="badge w-fit">POST /api/auth/login</div>
            <div class="badge w-fit">POST /api/auth/register</div>
            <div class="badge w-fit">POST /api/auth/forgot-password</div>
          </div>
        </div>
      </section>
    </div>

    <div *ngIf="forgotOpen()" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/70" (click)="closeForgot()"></div>

      <div class="relative w-full max-w-lg glass rounded-3xl p-6 shadow-soft animate-in fade-in zoom-in duration-300">
        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="badge">{{ 'AUTH.FORGOT_MODAL.BADGE' | translate }}</div>
            <div class="mt-2 text-xl font-semibold">{{ 'AUTH.FORGOT_MODAL.TITLE' | translate }}</div>
            <p class="mt-1 text-sm text-zinc-400">{{ 'AUTH.FORGOT_MODAL.DESC' | translate }}</p>
          </div>
          <button class="btn-ghost rounded-2xl px-3 py-2" (click)="closeForgot()">✕</button>
        </div>

        <form [formGroup]="forgotForm" (ngSubmit)="submitForgot()" class="mt-6 space-y-4">
          <div>
            <label class="text-xs text-zinc-400">{{ 'AUTH.FORGOT_MODAL.EMAIL_LABEL' | translate }}</label>
            <input class="input mt-2" type="email" formControlName="email" placeholder="{{ 'AUTH.LOGIN.EMAIL_PLACEHOLDER' | translate }}"/>
          </div>

          <div *ngIf="forgotMsg()" class="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 px-4 py-3 text-sm text-zinc-200">
            {{ forgotMsg() }}
          </div>

          <button class="btn-primary w-full" type="submit" [disabled]="forgotForm.invalid || forgotLoading()">
            <span>{{ forgotLoading() ? ('AUTH.FORGOT_MODAL.SENDING' | translate) : ('AUTH.FORGOT_MODAL.SEND' | translate) }}</span>
          </button>
        </form>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private t = inject(TranslateService);
  private auth = inject(AuthService);
  private router = inject(Router);

  apiUrl = environment.apiUrl;
  
  // Signals para Login
  loading = signal(false);
  error = signal<string | null>(null);

  // Signals para Forgot Password
  forgotOpen = signal(false);
  forgotLoading = signal(false);
  forgotMsg = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);

    const credentials = {
      email: this.form.value.email!,
      password: this.form.value.password!
    };

    this.auth.login(credentials).subscribe({
      next: (res) => {
        this.loading.set(false);
        // LÓGICA DE REDIRECCIÓN SEGÚN ESTADO DE CONTRASEÑA
        if (res.user.mustChangePassword) {
          this.router.navigate(['/change-password']);
        } else {
          this.router.navigate(['/catalog']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || this.t.instant('AUTH.LOGIN.INVALID_CREDENTIALS'));
      }
    });
  }

  // Métodos Forgot Password
  openForgot() { this.forgotOpen.set(true); }
  closeForgot() { 
    this.forgotOpen.set(false); 
    this.forgotMsg.set(null);
    this.forgotForm.reset();
  }

  submitForgot() {
    if (this.forgotForm.invalid) return;
    this.forgotLoading.set(true);

    this.auth.forgotPassword({ email: (this.forgotForm.value.email ?? '').trim() }).subscribe({
      next: (res) => {
        this.forgotLoading.set(false);
        this.forgotMsg.set(this.t.instant('AUTH.COMMON.FORGOT_GENERIC'));
      },
      error: () => {
        this.forgotLoading.set(false);
        this.forgotMsg.set(this.t.instant('AUTH.COMMON.FORGOT_GENERIC'));
      }
    });
  }
}