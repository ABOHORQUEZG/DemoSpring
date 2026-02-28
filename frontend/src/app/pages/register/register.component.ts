import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
  <div class="grid lg:grid-cols-2 gap-8 items-start">
    <section class="space-y-6">
      <div class="space-y-2">
        <div class="badge">{{ 'AUTH.REGISTER.BADGE' | translate }}</div>
        <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight">{{ 'AUTH.REGISTER.TITLE' | translate }}</h1>
        <p class="text-zinc-400 max-w-xl">
          {{ 'AUTH.REGISTER.DESC' | translate }}
        </p>
      </div>

      <div class="rounded-3xl border border-zinc-800/70 bg-zinc-900/40 p-6 shadow-soft">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label class="text-xs text-zinc-400">{{ 'AUTH.REGISTER.FULLNAME' | translate }}</label>
            <input class="input mt-2" type="text" placeholder="{{ 'AUTH.REGISTER.FULLNAME_PLACEHOLDER' | translate }}" formControlName="fullName" />
          </div>

          <div>
            <label class="text-xs text-zinc-400">{{ 'AUTH.REGISTER.EMAIL' | translate }}</label>
            <input class="input mt-2" type="email" placeholder="{{ 'AUTH.REGISTER.EMAIL_PLACEHOLDER' | translate }}" formControlName="email" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="text-xs text-zinc-400">{{ 'AUTH.REGISTER.PASSWORD' | translate }}</label>
              <input class="input mt-2" type="password" placeholder="••••••••" formControlName="password" />
            </div>
            <div>
              <label class="text-xs text-zinc-400">{{ 'AUTH.REGISTER.CONFIRM' | translate }}</label>
              <input class="input mt-2" type="password" placeholder="••••••••" formControlName="confirm" />
            </div>
          </div>

          <div *ngIf="error()" class="rounded-2xl border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-200">
            {{ error() }}
          </div>

          <button class="btn-primary w-full" type="submit" [disabled]="form.invalid || loading() || passwordMismatch()">
            <span *ngIf="!loading(); else spinner">{{ 'AUTH.REGISTER.CREATE' | translate }}</span>
            <ng-template #spinner>{{ 'AUTH.REGISTER.CREATING' | translate }}</ng-template>
          </button>

          <div class="flex items-center justify-between text-sm text-zinc-400">
            <a routerLink="/login" class="hover:text-zinc-200 transition">{{ 'AUTH.REGISTER.HAVE_ACCOUNT' | translate }}</a>
            <a routerLink="/catalog" class="hover:text-zinc-200 transition">{{ 'AUTH.REGISTER.GO_CATALOG' | translate }}</a>
          </div>

          <div *ngIf="passwordMismatch()" class="text-xs text-zinc-500">
            {{ 'AUTH.REGISTER.MISMATCH' | translate }}
          </div>
        </form>
      </div>
    </section>

    <section class="rounded-3xl border border-zinc-800/60 bg-gradient-to-br from-zinc-900/50 to-zinc-950 p-8 shadow-soft">
      <div class="space-y-3">
        <div class="text-sm text-zinc-400">{{ 'AUTH.REGISTER.INCLUDES' | translate }}</div>
        <div class="text-lg font-semibold">{{ 'AUTH.REGISTER.BEST_PRACTICES' | translate }}</div>
        <ul class="text-sm text-zinc-400 space-y-2 list-disc list-inside">
          <li>{{ 'AUTH.REGISTER.BP_1' | translate }}</li>
          <li>{{ 'AUTH.REGISTER.BP_2' | translate }}</li>
          <li>{{ 'AUTH.REGISTER.BP_3' | translate }}</li>
          <li>{{ 'AUTH.REGISTER.BP_4' | translate }}</li>
        </ul>
      </div>
    </section>
  </div>
  `
})
export class RegisterComponent {
  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(190)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    confirm: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]]
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService
  ) {}

  passwordMismatch(): boolean {
    const v = this.form.value;
    return !!v.password && !!v.confirm && v.password !== v.confirm;
  }

  onSubmit() {
    this.error.set(null);
    if (this.form.invalid || this.passwordMismatch()) return;

    this.loading.set(true);
    const payload = {
      fullName: this.form.value.fullName ?? '',
      email: this.form.value.email ?? '',
      password: this.form.value.password ?? ''
    };

    this.auth.register(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/catalog']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'No se pudo registrar.');
      }
    });
  }
}
