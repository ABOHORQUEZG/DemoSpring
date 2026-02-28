import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, of, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProductCardComponent } from '../../components/product-card.component';
import { ProductDetailModalComponent } from '../../components/product-detail-modal.component';
import { ProductService } from '../../core/services/product.service';
import { Product, ProductCategory } from '../../core/models';

type CatItem = { key: ProductCategory; labelKey: string };

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, ProductCardComponent, ProductDetailModalComponent],
  template: `
  <section class="space-y-6">
    <div class="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 shadow-soft">
      <div class="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl"></div>
      <div class="absolute -bottom-20 -left-24 h-72 w-72 rounded-full bg-brand-700/15 blur-3xl"></div>

      <div class="relative flex flex-col gap-6">
        <div class="space-y-2">
          <div class="badge w-fit">RF4 • RF5 • RF6</div>
          <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight">{{ 'CATALOG.TITLE' | translate }}</h1>
          <p class="text-slate-300/80 max-w-2xl">
            {{ 'CATALOG.SUBTITLE' | translate }}
          </p>
        </div>

        <div class="grid lg:grid-cols-3 gap-3 items-end">
          <div class="lg:col-span-2">
            <label class="text-xs text-slate-300/80">{{ 'CATALOG.SEARCH_LABEL' | translate }}</label>
            <input class="input mt-2" [formControl]="q" placeholder="{{ 'CATALOG.SEARCH_PLACEHOLDER' | translate }}" />
          </div>

          <div>
            <label class="text-xs text-slate-300/80">{{ 'CATALOG.FILTER_LABEL' | translate }}</label>
            <div class="mt-2 flex flex-wrap gap-2">
              <button type="button"
                class="btn-ghost"
                [class]="activeCategory() === null ? 'border-white/20 bg-white/10' : ''"
                (click)="setCategory(null)">
                {{ 'CATALOG.ALL' | translate }}
              </button>

              <button type="button"
                class="btn-ghost"
                *ngFor="let c of categories"
                [class]="activeCategory() === c.key ? 'border-white/20 bg-white/10' : ''"
                (click)="setCategory(c.key)">
                {{ c.labelKey | translate }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <div class="text-sm text-slate-300/80">
        <span class="text-slate-100 font-semibold">{{ total() }}</span> {{ 'CATALOG.RESULTS' | translate }}
      </div>
      <div class="text-xs text-slate-400">
        {{ 'CATALOG.HINT' | translate }}
      </div>
    </div>

    <div *ngIf="loading()" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div *ngFor="let _ of skeletons" class="rounded-3xl border border-white/10 bg-white/5 h-[320px] animate-pulse"></div>
    </div>

    <div *ngIf="!loading() && products().length === 0" class="rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
      <div class="text-lg font-semibold">{{ 'CATALOG.NO_RESULTS_TITLE' | translate }}</div>
      <p class="text-slate-300/80 mt-2">{{ 'CATALOG.NO_RESULTS_DESC' | translate }}</p>
    </div>

    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" *ngIf="!loading() && products().length > 0">
      <app-product-card *ngFor="let p of products()" [product]="p" (open)="openDetail($event)"></app-product-card>
    </div>
  </section>

  <app-product-detail-modal
    [open]="detailOpen()"
    [product]="selected()"
    (close)="detailOpen.set(false)">
  </app-product-detail-modal>
  `
})
export class ProductListComponent {
  private destroyRef = inject(DestroyRef);

  // Categorías fijas (valores reales del backend)
  categories: CatItem[] = [
    { key: 'BURGER', labelKey: 'CATEGORY_PLURAL.BURGER' },
    { key: 'DRINK', labelKey: 'CATEGORY_PLURAL.DRINK' },
    { key: 'DESSERT', labelKey: 'CATEGORY_PLURAL.DESSERT' },
    { key: 'PREMIUM_MEAT', labelKey: 'CATEGORY_PLURAL.PREMIUM_MEAT' },
    { key: 'MAIN_COURSE', labelKey: 'CATEGORY_PLURAL.MAIN_COURSE' }
  ];

  q = new FormControl<string>('', { nonNullable: true });
  category = signal<ProductCategory | null>(null);

  products = signal<Product[]>([]);
  total = signal(0);
  loading = signal(true);

  detailOpen = signal(false);
  selected = signal<Product | null>(null);

  skeletons = Array.from({ length: 6 });

  activeCategory = computed(() => this.category());

  constructor(private api: ProductService) {
    this.q.valueChanges.pipe(
      startWith(this.q.value),
      debounceTime(250),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.load());

    this.load();
  }

  setCategory(c: ProductCategory | null) {
    this.category.set(c);
    this.load();
  }

  openDetail(p: Product) {
    this.selected.set(p);
    this.detailOpen.set(true);
  }

  private load() {
    
    this.loading.set(true);
    this.api.search({
      q: this.q.value,
      category: this.category(),
      page: 0,
      size: 60
    }).pipe(
      catchError(() => of({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 60 })),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((res) => {
      this.products.set(res.content);
      this.total.set(res.totalElements);
      this.loading.set(false);
    });
  }
}
