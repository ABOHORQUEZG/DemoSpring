import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { AuthService } from './core/services/auth.service';
import { I18nService } from './core/services/i18n.service';

type LangOption = { code: 'es' | 'en' | 'pt'; labelKey: string };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NgIf, NgFor, AsyncPipe, TranslateModule],
  template: `
    <div class="min-h-screen">
      <header class="sticky top-0 z-40 border-b border-white/10 bg-brand-950/70 backdrop-blur">
        <div class="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">

          <a routerLink="/catalog" class="flex items-center gap-3 group">
            <div class="h-10 w-10 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg grid place-items-center">
              <svg viewBox="0 0 24 24" class="h-6 w-6 text-white" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 11c0-3.3 4-6 9-6s9 2.7 9 6" />
                <path d="M2 11h20" />
                <path d="M2 14h20" />
                <path d="M3 14c0 3.3 4 5 9 5s9-1.7 9-5" />
              </svg>
            </div>
            <div class="leading-tight">
              <div class="text-sm tracking-wide text-slate-300">{{ 'BRAND.TAGLINE' | translate }}</div>
              <div class="text-lg font-semibold text-white group-hover:text-amber-400 transition">{{ 'BRAND.NAME' | translate }}</div>
            </div>
          </a>

          <nav class="flex items-center gap-2">
            <div class="hidden sm:flex items-center gap-1 mr-1">
              <button
                type="button"
                *ngFor="let opt of langOptions"
                class="btn-ghost px-3 py-2 text-xs"
                [class]="currentLang() === opt.code ? 'border-white/20 bg-white/10' : ''"
                (click)="setLang(opt.code)">
                {{ opt.labelKey | translate }}
              </button>
            </div>

            <a routerLink="/catalog" class="btn-ghost">{{ 'NAV.CATALOG' | translate }}</a>

            <ng-container *ngIf="(auth.user$ | async) as u; else guest">
              <span class="hidden sm:inline-flex badge">{{ 'NAV.GREETING' | translate:{ name: u.fullName } }}</span>
              <button class="btn-primary" (click)="logout()">{{ 'NAV.LOGOUT' | translate }}</button>
            </ng-container>

            <ng-template #guest>
              <a routerLink="/login" class="btn-primary">{{ 'NAV.LOGIN' | translate }}</a>
            </ng-template>
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-4 py-8">
        <router-outlet></router-outlet>
      </main>

      <footer class="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
        <div class="border-t border-white/10 pt-6 flex items-center justify-between">
          <span>{{ 'FOOTER.COPYRIGHT' | translate:{ year: year() } }}</span>
          <span class="hidden sm:block">{{ 'FOOTER.TAGLINE' | translate }}</span>
        </div>
      </footer>
    </div>
  `
})
export class AppComponent {
  year = signal(new Date().getFullYear());

  langOptions: LangOption[] = [
    { code: 'es', labelKey: 'NAV.LANG_ES' },
    { code: 'en', labelKey: 'NAV.LANG_EN' },
    { code: 'pt', labelKey: 'NAV.LANG_PT' }
  ];

  constructor(public auth: AuthService, private i18n: I18nService) {
    this.i18n.init();
  }

  logout(): void {
    this.auth.logout();
  }

  setLang(code: LangOption['code']): void {
    this.i18n.use(code);
  }

  currentLang(): LangOption['code'] {
    return this.i18n.current();
  }
}
