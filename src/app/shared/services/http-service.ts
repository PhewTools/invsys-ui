import {
  HttpClient,
  HttpContext,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthSessionService } from './auth-session-service';

type QueryParamValue = string | number | boolean | null | undefined;
type QueryParamArrayValue = QueryParamValue[];
type QueryParams = Record<string, QueryParamValue | QueryParamArrayValue>;
type HeaderValue = string | string[];
type HeaderMap = Record<string, HeaderValue>;

export interface HttpServiceOptions {
  params?: QueryParams | HttpParams;
  headers?: HeaderMap | HttpHeaders;
  context?: HttpContext;
  withCredentials?: boolean;
  reportProgress?: boolean;
}

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '',
});

const TENANT_HEADER = 'X-Tenant-Id';
const AUTHORIZATION_HEADER = 'Authorization';
const TENANT_STORAGE_KEY = 'invsys.tenantId';

@Injectable({ providedIn: 'root' })
export class HttpService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly authSession = inject(AuthSessionService);

  setTenantId(tenantId: string) {
    const value = tenantId.trim();
    if (!value) {
      this.clearTenantId();
      return;
    }

    localStorage.setItem(TENANT_STORAGE_KEY, value);
    sessionStorage.setItem(TENANT_STORAGE_KEY, value);
  }

  clearTenantId() {
    localStorage.removeItem(TENANT_STORAGE_KEY);
    sessionStorage.removeItem(TENANT_STORAGE_KEY);
  }

  get<T>(endpoint: string, options: HttpServiceOptions = {}): Observable<T> {
    return this.http.get<T>(this.buildUrl(endpoint), this.toRequestOptions(options));
  }

  post<T, TBody = unknown>(
    endpoint: string,
    body?: TBody,
    options: HttpServiceOptions = {},
  ): Observable<T> {
    return this.http.post<T>(this.buildUrl(endpoint), body, this.toRequestOptions(options));
  }

  put<T, TBody = unknown>(
    endpoint: string,
    body?: TBody,
    options: HttpServiceOptions = {},
  ): Observable<T> {
    return this.http.put<T>(this.buildUrl(endpoint), body, this.toRequestOptions(options));
  }

  patch<T, TBody = unknown>(
    endpoint: string,
    body?: TBody,
    options: HttpServiceOptions = {},
  ): Observable<T> {
    return this.http.patch<T>(this.buildUrl(endpoint), body, this.toRequestOptions(options));
  }

  delete<T>(endpoint: string, options: HttpServiceOptions = {}): Observable<T> {
    return this.http.delete<T>(this.buildUrl(endpoint), this.toRequestOptions(options));
  }

  request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    endpoint: string,
    options: HttpServiceOptions & { body?: unknown } = {},
  ): Observable<T> {
    const { body, ...rest } = options;
    return this.http.request<T>(method, this.buildUrl(endpoint), {
      ...this.toRequestOptions(rest),
      body,
    });
  }

  private buildUrl(endpoint: string): string {
    if (this.isAbsoluteUrl(endpoint)) {
      return endpoint;
    }

    const normalizedBase = this.apiBaseUrl.replace(/\/+$/, '');
    const normalizedEndpoint = endpoint.replace(/^\/+/, '');

    if (!normalizedBase) {
      return `/${normalizedEndpoint}`;
    }

    return `${normalizedBase}/${normalizedEndpoint}`;
  }

  private isAbsoluteUrl(url: string): boolean {
    return /^https?:\/\//i.test(url);
  }

  private toRequestOptions(options: HttpServiceOptions) {
    const withTenant = this.withTenantHeader(this.buildHeaders(options.headers));
    return {
      params: this.buildParams(options.params),
      headers: this.withAuthHeader(withTenant),
      context: options.context,
      withCredentials: options.withCredentials,
      reportProgress: options.reportProgress,
    };
  }

  private buildParams(params?: QueryParams | HttpParams): HttpParams | undefined {
    if (!params) {
      return undefined;
    }

    if (params instanceof HttpParams) {
      return params;
    }

    let result = new HttpParams();

    for (const [key, value] of Object.entries(params)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item !== null && item !== undefined) {
            result = result.append(key, String(item));
          }
        }
        continue;
      }

      if (value !== null && value !== undefined) {
        result = result.set(key, String(value));
      }
    }

    return result;
  }

  private buildHeaders(headers?: HeaderMap | HttpHeaders): HttpHeaders | undefined {
    if (!headers) {
      return undefined;
    }

    if (headers instanceof HttpHeaders) {
      return headers;
    }

    let result = new HttpHeaders();

    for (const [key, value] of Object.entries(headers)) {
      result = Array.isArray(value) ? result.set(key, value.join(',')) : result.set(key, value);
    }

    return result;
  }

  private withTenantHeader(headers?: HttpHeaders): HttpHeaders | undefined {
    const tenantId = this.getTenantId();
    if (!tenantId) {
      return headers;
    }

    if (!headers) {
      return new HttpHeaders().set(TENANT_HEADER, tenantId);
    }

    if (headers.has(TENANT_HEADER)) {
      return headers;
    }

    return headers.set(TENANT_HEADER, tenantId);
  }

  private withAuthHeader(headers?: HttpHeaders): HttpHeaders | undefined {
    const token = this.authSession.getToken();
    if (!token) {
      return headers;
    }

    const headerValue = `Bearer ${token}`;

    if (!headers) {
      return new HttpHeaders().set(AUTHORIZATION_HEADER, headerValue);
    }

    if (headers.has(AUTHORIZATION_HEADER)) {
      return headers;
    }

    return headers.set(AUTHORIZATION_HEADER, headerValue);
  }

  private getTenantId(): string | null {
    const sessionTenant = sessionStorage.getItem(TENANT_STORAGE_KEY);
    if (sessionTenant?.trim()) {
      return sessionTenant.trim();
    }

    const localTenant = localStorage.getItem(TENANT_STORAGE_KEY);
    if (localTenant?.trim()) {
      return localTenant.trim();
    }

    return null;
  }
}
