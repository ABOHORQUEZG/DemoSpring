import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

type SupportedLang = 'es' | 'en' | 'pt';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly storageKey = 'lang';
  readonly supported: SupportedLang[] = ['es', 'en', 'pt'];

  constructor(private translate: TranslateService) {}

  init(): void {
    this.translate.addLangs(this.supported);
    this.translate.setDefaultLang('es');

    const saved = (localStorage.getItem(this.storageKey) || '').toLowerCase();
    const browser = (navigator.language || '').toLowerCase();

    const candidate = (saved || browser).startsWith('pt') ? 'pt'
      : (saved || browser).startsWith('en') ? 'en'
      : (saved || browser).startsWith('es') ? 'es'
      : 'es';

    this.use(candidate as SupportedLang);
  }

  use(lang: SupportedLang): void {
    localStorage.setItem(this.storageKey, lang);
    this.translate.use(lang);
    document.documentElement.lang = lang;
  }

  current(): SupportedLang {
    const v = (this.translate.currentLang || this.translate.defaultLang || 'es').toLowerCase();
    return (this.supported as string[]).includes(v) ? (v as SupportedLang) : 'es';
  }

  intlLocale(): string {
    const lang = this.current();
    if (lang === 'en') return 'en-US';
    if (lang === 'pt') return 'pt-BR';
    return 'es-CO';
  }
}
