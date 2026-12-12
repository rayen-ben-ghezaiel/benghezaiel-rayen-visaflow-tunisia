import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { AuthResponse, LoginRequest, RegisterRequest, User } from './models';

const TOKEN_KEY = 'visaflow.token';
const USER_KEY = 'visaflow.user';

/** localStorage can throw (private mode, blocked storage), so every access is guarded. */
function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* the session simply will not survive a page reload */
  }
}

/** Reads the `exp` claim (in ms) of a JWT without verifying it. The server verifies it. */
export function tokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const exp = JSON.parse(atob(payload)).exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Session state kept in Signals. Components read `user`, `isLoggedIn`, `isAdmin`;
 * only this service changes them.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(null);
  private readonly _user = signal<User | null>(null);

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._token() !== null && this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  constructor() {
    this.restoreSession();
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, credentials)
      .pipe(tap((response) => this.startSession(response)));
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, data)
      .pipe(tap((response) => this.startSession(response)));
  }

  logout(redirect = true): void {
    this._token.set(null);
    this._user.set(null);
    writeStorage(TOKEN_KEY, null);
    writeStorage(USER_KEY, null);
    if (redirect) {
      void this.router.navigate(['/']);
    }
  }

  private startSession(response: AuthResponse): void {
    this._token.set(response.token);
    this._user.set(response.user);
    writeStorage(TOKEN_KEY, response.token);
    writeStorage(USER_KEY, JSON.stringify(response.user));
  }

  private restoreSession(): void {
    const token = readStorage(TOKEN_KEY);
    const rawUser = readStorage(USER_KEY);
    if (!token || !rawUser) return;
    const expiry = tokenExpiry(token);
    if (expiry !== null && expiry <= Date.now()) {
      this.logout(false);
      return;
    }
    try {
      this._user.set(JSON.parse(rawUser) as User);
      this._token.set(token);
    } catch {
      this.logout(false);
    }
  }
}
