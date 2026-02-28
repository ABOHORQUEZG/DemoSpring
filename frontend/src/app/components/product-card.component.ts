import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { I18nService } from '../core/services/i18n.service';
import { Product } from '../core/models';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [NgIf, TranslateModule],
  template: `
    <button 
      type="button"
      class="group relative overflow-hidden rounded-3xl border border-zinc-800/60 bg-zinc-900/40 text-left shadow-soft transition hover:-translate-y-1 hover:bg-zinc-900/60 hover:border-zinc-700/70 active:translate-y-0"
      (click)="open.emit(product)"
    >
      <div class="relative h-44 w-full overflow-hidden">
        <img 
          [src]="product.imageUrl" 
          [alt]="product.name"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105" 
        />
        <div class="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/10 to-transparent"></div>
        
        <div class="absolute left-4 bottom-3 right-4 flex items-end justify-between gap-3">
          <div class="min-w-0">
            <div class="text-sm text-zinc-300 truncate">
              {{ ('CATEGORY.' + product.category) | translate }}
            </div>
            <div class="text-base font-semibold text-white truncate">
              {{ product.name }}
            </div>
          </div>
          <div class="shrink-0 rounded-2xl bg-white text-zinc-950 px-3 py-1 text-sm font-semibold">
            {{ formatPrice(product.price) }}
          </div>
        </div>
      </div>

      <div class="p-4">
        <p class="text-sm text-zinc-300 line-clamp-2">
          {{ product.description }}
        </p>
        
        <div class="mt-4 flex items-center justify-between">
          <span class="badge" *ngIf="product.available; else sold">
            {{ 'PRODUCT.AVAILABLE' | translate }}
          </span>
          <ng-template #sold>
            <span class="badge border-red-900/60 bg-red-950/30 text-red-200">
              {{ 'PRODUCT.NOT_AVAILABLE' | translate }}
            </span>
          </ng-template>

          <span class="text-xs text-zinc-500 group-hover:text-zinc-400 transition">
            {{ 'PRODUCT.VIEW_DETAIL' | translate }}
          </span>
        </div>
      </div>
    </button>
  `
})
export class ProductCardComponent {
  constructor(private i18n: I18nService) {}

  @Input({ required: true }) product!: Product;
  @Output() open = new EventEmitter<Product>();

  /**
   * Formatea el precio a moneda colombiana (COP).
   */
  formatPrice(value: number): string {
    return new Intl.NumberFormat(this.i18n.intlLocale(), {
      style: 'currency',
      currency: 'COP',
      currencyDisplay: 'symbol',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }
}
