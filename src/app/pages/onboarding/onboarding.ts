import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '../../shared/services/http-service';

interface CreateTenantRequest {
  name: string;
  slug: string;
}

interface TenantStatusResponse {
  id?: string;
  tenantId?: string;
  tenantID?: string;
  status?: string;
}

interface CreateAdminUserRequest {
  tenantId: string;
  name: string;
  email: string;
  password: string;
  role: 'admin';
}

@Component({
  selector: 'app-onboarding',
  imports: [FormsModule, RouterLink],
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.css',
})
export class Onboarding {
  private readonly router = inject(Router);
  private readonly http = inject(HttpService);

  protected tenantName = signal('');
  protected tenantSlug = signal('');
  protected firstName = signal('');
  protected lastName = signal('');
  protected email = signal('');
  protected password = signal('');
  protected isSubmitting = signal(false);
  protected statusMessage = signal('');
  protected errorMessage = signal('');

  protected onSlugInput(value: string) {
    const normalized = value
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 63);

    this.tenantSlug.set(normalized);
  }

  protected async onSubmit() {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set('');
    this.statusMessage.set('Creating tenant...');
    this.isSubmitting.set(true);

    try {
      const tenantPayload: CreateTenantRequest = {
        name: this.tenantName().trim(),
        slug: this.tenantSlug().trim().toLowerCase(),
      };

      const tenantResponse = await firstValueFrom(
        this.http.post<Record<string, unknown>, CreateTenantRequest>('/onboarding', tenantPayload),
      );

      const tenantId = this.extractTenantId(tenantResponse);
      if (!tenantId) {
        throw new Error('Tenant was created but no tenant ID was returned.');
      }

      this.http.setTenantId(tenantId);
      this.statusMessage.set('Checking tenant status...');
      await this.ensureTenantIsActive(tenantId);

      this.statusMessage.set('Creating admin user...');
      const adminPayload: CreateAdminUserRequest = {
        tenantId,
        name: `${this.firstName().trim()} ${this.lastName().trim()}`.trim(),
        email: this.email().trim().toLowerCase(),
        password: this.password(),
        role: 'admin',
      };

      await firstValueFrom(this.http.post<unknown, CreateAdminUserRequest>('/users/new', adminPayload));

      this.statusMessage.set('Account created. Redirecting to sign in...');
      await this.router.navigate(['/login'], {
        queryParams: { email: this.email().trim().toLowerCase() },
      });
    } catch (error: unknown) {
      this.errorMessage.set(this.getErrorMessage(error));
      this.statusMessage.set('');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private async ensureTenantIsActive(tenantId: string) {
    const maxAttempts = 5;
    let lastStatus: string | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const response = await firstValueFrom(
        this.http.get<TenantStatusResponse>(`/tenants/${encodeURIComponent(tenantId)}`),
      );

      lastStatus = response?.status;
      if (lastStatus === 'ACTIVE') {
        return;
      }

      if (attempt < maxAttempts) {
        await this.delay(1000);
      }
    }

    throw new Error(
      `Tenant is not active yet (current status: ${lastStatus ?? 'UNKNOWN'}). Please try again shortly.`,
    );
  }

  private extractTenantId(payload: Record<string, unknown>): string | null {
    const direct =
      payload['tenantId'] ??
      payload['tenantID'] ??
      payload['id'] ??
      ((payload['tenant'] as Record<string, unknown> | undefined)?.['id'] ?? null);

    if (typeof direct === 'string' && direct.trim()) {
      return direct;
    }

    if (typeof direct === 'number') {
      return String(direct);
    }

    return null;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const apiMessage =
        (error.error as { message?: string; error?: string } | null)?.message ??
        (error.error as { message?: string; error?: string } | null)?.error;

      if (apiMessage) {
        return apiMessage;
      }

      return `Request failed (${error.status || 'unknown'}). Please verify your data and try again.`;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Something went wrong. Please try again.';
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
