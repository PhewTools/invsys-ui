import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthSessionService } from '../../shared/services/auth-session-service';
import { HttpService } from '../../shared/services/http-service';

interface LoginRequest {
  email: string;
  password: string;
}

interface TenantItem {
  id?: string | number;
  tenantId?: string | number;
  name?: string;
}

interface LoginResponse {
  token?: string;
  accessToken?: string;
  access_token?: string;
  refreshToken?: string;
  refresh_token?: string;
  [key: string]: unknown;
}

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpService);
  private readonly authSession = inject(AuthSessionService);

  protected tenantName = signal('');
  protected email = signal('');
  protected password = signal('');
  protected remember = signal(false);
  protected isSubmitting = signal(false);
  protected errorMessage = signal('');

  constructor() {
    const email = this.route.snapshot.queryParamMap.get('email');
    if (email) {
      this.email.set(email);
    }
  }

  protected async onSubmit() {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set('');
    this.isSubmitting.set(true);

    try {
      const tenantName = this.tenantName().trim();
      if (!tenantName) {
        throw new Error('Tenant name is required.');
      }

      this.http.clearTenantId();
      const tenantId = await this.resolveTenantIdByName(tenantName);
      this.http.setTenantId(tenantId);

      const payload: LoginRequest = {
        email: this.email().trim().toLowerCase(),
        password: this.password(),
      };

      const response = await firstValueFrom(
        this.http.post<LoginResponse, LoginRequest>('/auth/login', payload),
      );

      this.storeAuth(response);
      await this.router.navigate(['/dashboard']);
    } catch (error: unknown) {
      this.errorMessage.set(this.getErrorMessage(error));
    } finally {
      this.isSubmitting.set(false);
    }
  }
  

  private storeAuth(response: LoginResponse) {
    this.authSession.setSession(
      {
        token: response.token,
        accessToken: response.accessToken ?? response.access_token,
        refreshToken: response.refreshToken ?? response.refresh_token,
        ...response,
      },
      this.remember(),
    );
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const apiMessage =
        (error.error as { message?: string; error?: string } | null)?.message ??
        (error.error as { message?: string; error?: string } | null)?.error;

      if (apiMessage) {
        return apiMessage;
      }

      if (error.status === 401) {
        return 'Invalid email or password.';
      }

      return `Login failed (${error.status || 'unknown'}). Please try again.`;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Unable to sign in right now. Please try again.';
  }

  private async resolveTenantIdByName(tenantName: string): Promise<string> {
    const response = await firstValueFrom(
      this.http.get<unknown>('/tenants/byname?name=' + tenantName),
    );
    const tenantId = (response as { id: string }).id;
    if (!tenantId) {
      throw new Error('Unable to resolve tenant id from the tenant lookup response.');
    }

    return tenantId;
  }

  private findTenantByName(response: unknown, tenantName: string): unknown {
    const normalizedInput = tenantName.trim().toLowerCase();

    const asArray = this.extractCollection(response);
    if (asArray.length === 1) {
      return asArray[0];
    }

    if (asArray.length > 1) {
      const exact = asArray.find((item) => {
        const candidate = this.readString((item as TenantItem).name);
        return candidate?.toLowerCase() === normalizedInput;
      });

      if (exact) {
        return exact;
      }
    }

    if (this.isRecord(response)) {
      return response;
    }

    throw new Error(`No tenant found for "${tenantName}".`);
  }

  private extractCollection(response: unknown): unknown[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (!this.isRecord(response)) {
      return [];
    }

    const data = response['data'];
    if (Array.isArray(data)) {
      return data;
    }

    const items = response['items'];
    if (Array.isArray(items)) {
      return items;
    }

    return [];
  }

  private readString(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const normalized = value.trim();
    return normalized || null;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }
}
