import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagedResponse, Product, ProductCategory } from '../models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/api/products/categories`);
  }

  search(params: { q?: string; category?: ProductCategory | null; page?: number; size?: number }): Observable<PagedResponse<Product>> {
    let httpParams = new HttpParams()
      .set('page', String(params.page ?? 0))
      .set('size', String(params.size ?? 40));

    if (params.q && params.q.trim().length > 0) httpParams = httpParams.set('q', params.q.trim());
    if (params.category) httpParams = httpParams.set('category', params.category);

    return this.http.get<PagedResponse<Product>>(`${environment.apiUrl}/api/products`, { params: httpParams });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${environment.apiUrl}/api/products/${id}`);
  }
}
