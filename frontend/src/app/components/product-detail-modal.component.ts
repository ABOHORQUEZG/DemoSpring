import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { I18nService } from '../core/services/i18n.service';
import { Product } from '../core/models';

@Component({
  selector: 'app-product-detail-modal',
  standalone: true,
  imports: [NgIf, TranslateModule],
  template: `
  <div *ngIf="open" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/70" (click)="close.emit()"></div>

    <div class="absolute inset-x-0 top-10 mx-auto w-[92vw] max-w-3xl">
      <div class="glass rounded-3xl overflow-hidden shadow-soft border border-zinc-800/70">
        <div class="relative h-64 w-full overflow-hidden">
          <img [src]="product?.imageUrl" [alt]="product?.name" class="h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/30 to-transparent"></div>

          <button type="button"
            class="absolute right-4 top-4 btn-ghost rounded-2xl px-3 py-2"
            (click)="close.emit()">
            ✕
          </button>

          <div class="absolute left-6 bottom-5 right-6">
            <div class="text-sm text-zinc-300">{{ (product?.category ? ('CATEGORY.' + product?.category) : '') | translate }}</div>
            <div class="text-2xl font-semibold text-white">{{ product?.name }}</div>
          </div>
        </div>

        <div class="p-6 space-y-4">
          <p class="text-sm text-zinc-300 leading-relaxed">{{ product?.description }}</p>

          <div class="flex items-center justify-between">
            <span class="badge" *ngIf="product?.available; else sold">{{ 'PRODUCT.AVAILABLE' | translate }}</span>
            <ng-template #sold><span class="badge border-red-900/60 bg-red-950/30 text-red-200">{{ 'PRODUCT.NOT_AVAILABLE' | translate }}</span></ng-template>

            <div class="text-xl font-semibold text-white">
              {{ formatPrice(product?.price ?? 0) }}
            </div>
          </div>

          <div class="pt-2 flex gap-2">
            <button class="btn-primary w-full">{{ 'PRODUCT.ADD' | translate }}</button>
            <button class="btn-ghost w-full" (click)="close.emit()">{{ 'PRODUCT.CLOSE' | translate }}</button>
          </div>

        </div>
      </div>
    </div>
  </div>
  `
})
export class ProductDetailModalComponent {
  constructor(private i18n: I18nService) {}

  @Input() open = false;
  @Input() product: Product | null = null;
  @Output() close = new EventEmitter<void>();

  formatPrice(value: number): string {
  return new Intl.NumberFormat(this.i18n.intlLocale(), {
    style: 'currency',
    currency: 'COP',
    currencyDisplay: 'code',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}
}
