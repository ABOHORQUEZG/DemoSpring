import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, User } from '../models';

type LoginPayload = { email: string; password: string };
type RegisterPayload = { fullName: string; email: string; password: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'gourmet_token';
  private readonly userKey = 'gourmet_user';

  private userSubject = new BehaviorSubject<User | null>(this.readUser());
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  get user(): User | null {
    return this.userSubject.value;
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/api/auth/login`, payload)
      .pipe(tap((res) => this.setSession(res)));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/api/auth/register`, payload)
      .pipe(tap((res) => this.setSession(res)));
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userSubject.next(null);
  }

  forgotPassword(payload: { email: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/api/auth/forgot-password`, payload);
  }

  changePassword(payload: { newPassword: string }): Observable<{ message: string }> {
    return this.http
      .post<{ message: string }>(`${environment.apiUrl}/api/auth/change-password`, payload)
      .pipe(tap(() => this.markPasswordChanged()));
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem(this.tokenKey, res.token);
    localStorage.setItem(this.userKey, JSON.stringify(res.user));
    this.userSubject.next(res.user);
  }

  private readUser(): User | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      localStorage.removeItem(this.userKey);
      return null;
    }
  }

  private markPasswordChanged(): void {
    const u = this.userSubject.value;
    if (!u) return;
    const next = { ...u, mustChangePassword: false };
    localStorage.setItem(this.userKey, JSON.stringify(next));
    this.userSubject.next(next);
  }
}
