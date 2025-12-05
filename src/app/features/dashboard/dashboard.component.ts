// src/app/features/dashboard/dashboard.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { User } from '../../models/auth.model';
import { CalendarComponent } from '../../shared/components/calendar/calendar.component';
import { NavigationService } from '../../core/services/navigation.service';
import { AuthService } from '../../core/services/auth.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CalendarComponent, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  user: User | null = null;
  isMobileMenuOpen = false;
  tokenTimeLeft: number = 0;
  private tokenTimer: any;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private router: Router,
    private navigationService: NavigationService
  ) {}

  ngOnInit() {
    console.log('🎯 Dashboard - Iniciando');

    this.user = this.authService.getCurrentUser();

    // Verificar autenticación inicial
    if (!this.authService.isAuthenticated()) {
      this.authService.logout();
      return;
    }

    // Escuchar cambios en el usuario (cuando se hace logout automáticamente)
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (!user) {
          console.log('🔐 Usuario desautenticado - Redirigiendo...');
        } else {
          this.user = user;
        }
      });

    // Iniciar contador de tiempo del token
    this.startTokenTimer();
  }

  ngOnDestroy() {
    console.log('🧹 Dashboard - Limpiando');
    this.navigationService.cleanup();
    this.clearTokenTimer();
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Iniciar timer para mostrar tiempo restante del token
   */
  private startTokenTimer(): void {
    this.updateTokenTime();

    this.tokenTimer = setInterval(() => {
      this.updateTokenTime();
    }, 1000);
  }

  /**
   * Actualizar tiempo restante del token
   */
  private updateTokenTime(): void {
    if (this.tokenTimeLeft > 0 && this.tokenTimeLeft <= 30) {
      console.warn(`⚠️ El token expira en ${this.tokenTimeLeft} segundos`);
    }

    if (this.tokenTimeLeft === 0) {
      this.clearTokenTimer();
    }
  }

  /**
   * Limpiar timer del token
   */
  private clearTokenTimer(): void {
    if (this.tokenTimer) {
      clearInterval(this.tokenTimer);
      this.tokenTimer = null;
    }
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  logout() {
    this.authService.logout();
  }

  /**
   * Formatear tiempo restante para mostrar
   */
  getFormattedTimeLeft(): string {
    if (this.tokenTimeLeft <= 0) return 'Expirado';

    const minutes = Math.floor(this.tokenTimeLeft / 60);
    const seconds = this.tokenTimeLeft % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Obtener clase CSS para el contador
   */
  getTimeLeftClass(): string {
    if (this.tokenTimeLeft > 120) return 'time-safe';
    if (this.tokenTimeLeft > 30) return 'time-warning';
    return 'time-danger';
  }

  getTokenPreview(): string {
    const token = this.authService.getToken();
    return token ? `${token.substring(0, 20)}...` : 'No disponible';
  }

  onDayClick(event: any): void {
    console.log('Día clickeado:', event);
    if (event.events) {
      console.log('Eventos del día:', event.events);
      this.showNotification(
        `Tienes eventos para el ${event.date.getDate()}/${
          event.date.getMonth() + 1
        }`
      );
    } else {
      console.log('No hay eventos para este día');
    }
  }

  private showNotification(message: string): void {
    console.log('Notificación:', message);
  }

  getUserInitials(): string {
    if (!this.user?.name) return 'U';
    return this.user.name
      .split(' ')
      .map((name) => name[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}