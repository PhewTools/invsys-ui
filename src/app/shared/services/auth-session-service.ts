import { Injectable, computed, signal } from '@angular/core';

export interface AuthUser {
  name: string;
  email: string;
  initials: string;
}

export interface LoginSessionPayload {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: unknown;
}

const AUTH_TOKEN_KEY = 'invsys.authToken';
const REFRESH_TOKEN_KEY = 'invsys.refreshToken';
const AUTH_PAYLOAD_KEY = 'invsys.authPayload';

@Injectable({ providedIn: 'root' })
export class AuthSessionService {
  private readonly token = signal<string | null>(this.readTokenFromStorage());

  readonly user = computed<AuthUser>(() => this.extractUserFromToken(this.token()));

  getToken(): string | null {
    return this.token();
  }

  setSession(payload: LoginSessionPayload, remember: boolean) {
    const token = payload.accessToken ?? payload.token;
    const storage = remember ? localStorage : sessionStorage;

    this.clearStorage(localStorage);
    this.clearStorage(sessionStorage);

    if (token) {
      storage.setItem(AUTH_TOKEN_KEY, token);
      this.token.set(token);
    } else {
      this.token.set(null);
    }

    if (typeof payload.refreshToken === 'string' && payload.refreshToken) {
      storage.setItem(REFRESH_TOKEN_KEY, payload.refreshToken);
    }

    storage.setItem(AUTH_PAYLOAD_KEY, JSON.stringify(payload));
  }

  clearSession() {
    this.clearStorage(localStorage);
    this.clearStorage(sessionStorage);
    this.token.set(null);
  }

  private clearStorage(storage: Storage) {
    storage.removeItem(AUTH_TOKEN_KEY);
    storage.removeItem(REFRESH_TOKEN_KEY);
    storage.removeItem(AUTH_PAYLOAD_KEY);
  }

  private readTokenFromStorage(): string | null {
    const sessionToken = sessionStorage.getItem(AUTH_TOKEN_KEY);
    if (sessionToken) {
      return sessionToken;
    }

    return localStorage.getItem(AUTH_TOKEN_KEY);
  }

  private extractUserFromToken(token: string | null): AuthUser {
    const claims = this.decodeJwtPayload(token);
    const name = this.readName(claims);
    const email = this.readEmail(claims);

    return {
      name,
      email,
      initials: this.getInitials(name, email),
    };
  }

  private readName(claims: Record<string, unknown> | null): string {
    if (!claims) {
      return 'User';
    }

    const directName = this.readString(claims['userFullName']);
    if (directName) {
      return directName;
    }

    const givenName = this.readString(claims['given_name']);
    const familyName = this.readString(claims['family_name']);
    const fullName = `${givenName ?? ''} ${familyName ?? ''}`.trim();
    if (fullName) {
      return fullName;
    }

    const preferred = this.readString(claims['preferred_username']);
    if (preferred) {
      return preferred;
    }

    const email = this.readEmail(claims);
    if (email && email !== 'user@example.com') {
      return email.split('@')[0];
    }

    const subject = this.readString(claims['sub']);
    return subject || 'User';
  }

  private readEmail(claims: Record<string, unknown> | null): string {
    if (!claims) {
      return 'user@example.com';
    }

    return (
      this.readString(claims['email']) ||
      this.readString(claims['upn']) ||
      this.readString(claims['preferred_username']) ||
      'user@example.com'
    );
  }

  private readString(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalized = value.trim();
    return normalized || null;
  }

  private decodeJwtPayload(token: string | null): Record<string, unknown> | null {
    if (!token) {
      return null;
    }

    const parts = token.split('.');
    if (parts.length < 2) {
      return null;
    }

    try {
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=');
      const decoded = atob(padded);
      return JSON.parse(decoded) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  private getInitials(name: string, email: string): string {
    const words = name.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    if (words.length === 1 && words[0].length >= 2) {
      return words[0].slice(0, 2).toUpperCase();
    }

    const local = email.split('@')[0] || 'us';
    return local.slice(0, 2).toUpperCase();
  }
}
