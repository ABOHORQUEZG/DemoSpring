export type ProductCategory = 'BURGER' | 'DRINK' | 'DESSERT' | 'PREMIUM_MEAT' | 'MAIN_COURSE';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  available: boolean;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  roles: string[];
  mustChangePassword: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

