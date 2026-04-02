import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Sidebar } from '../../components/sidebar/sidebar';
import { TopBar } from '../../components/top-bar/top-bar';
import { AuthSessionService } from '../../shared/services/auth-session-service';
import { HttpService } from '../../shared/services/http-service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Sidebar, TopBar],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  private readonly authSession = inject(AuthSessionService);
  private readonly http = inject(HttpService);
  private readonly router = inject(Router);

  protected sidebarCollapsed = signal(false);
  protected readonly currentUserName = computed(() => this.authSession.user().name);
  protected readonly currentUserEmail = computed(() => this.authSession.user().email);
  protected readonly currentUserInitials = computed(() => this.authSession.user().initials);

  protected toggleSidebar() {
    this.sidebarCollapsed.update((v) => !v);
  }

  protected async onLogout() {
    const redirectTo = this.router.url;
    this.authSession.clearSession();
    this.http.clearTenantId();
    await this.router.navigate(['/login'], { queryParams: { redirectTo } });
  }
}
