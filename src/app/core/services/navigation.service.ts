// src/app/core/services/navigation.service.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  private isBrowser: boolean;
  private isNavigationLocked = false;
  private navigationHistory: string[] = [];
  private lastProgrammaticNavigation = 0;

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.trackNavigation();
  }

  /**
   * Bloquear SOLO navegación del navegador (back/forward) pero permitir navegación programática
   */
  lockBrowserNavigation(): void {
    if (!this.isBrowser || this.isNavigationLocked) return;

    this.isNavigationLocked = true;
    console.log('🔒 NavigationService - Navegación del browser bloqueada');

    window.addEventListener('popstate', this.handleBrowserNavigation.bind(this));
  }

  /**
   * Manejar navegación del navegador de forma más inteligente
   */
  private handleBrowserNavigation(event: PopStateEvent): void {
    if (!this.isNavigationLocked) return;

    // PERMITIR navegación si fue programática reciente
    const timeSinceLastProgrammaticNav = Date.now() - this.lastProgrammaticNavigation;
    if (timeSinceLastProgrammaticNav < 2000) {
      console.log('✅ NavigationService - Permitir navegación programática reciente');
      return;
    }

    // Solo bloquear navegación del browser (back/forward)
    console.log('🚫 NavigationService - Bloqueando navegación del browser');
    event.preventDefault();
    
    // Mantener al usuario en la página actual
    history.pushState(null, '', window.location.href);
  }

  /**
   * Desbloquear la navegación
   */
  unlockBrowserNavigation(): void {
    if (!this.isBrowser || !this.isNavigationLocked) return;

    this.isNavigationLocked = false;
    console.log('🔓 NavigationService - Navegación desbloqueada');
    window.removeEventListener('popstate', this.handleBrowserNavigation.bind(this));
  }

  /**
   * Trackear navegación para debugging
   */
  private trackNavigation(): void {
    if (!this.isBrowser) return;

    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        console.log('🔄 NavigationService - NavigationStart:', event.url);
      }
      
      if (event instanceof NavigationEnd) {
        console.log('✅ NavigationService - NavigationEnd:', event.url);
        this.navigationHistory.push(event.url);
      }

      if (event instanceof NavigationCancel) {
        console.log('❌ NavigationService - NavigationCancel');
      }

      if (event instanceof NavigationError) {
        console.log('💥 NavigationService - NavigationError:', event.error);
      }
    });
  }

  /**
   * Marcar navegación como programática (para permitirla)
   */
  markProgrammaticNavigation(): void {
    this.lastProgrammaticNavigation = Date.now();
    console.log('📍 NavigationService - Marcando navegación programática');
  }

  /**
   * Navegar permitiendo la navegación programática
   */
  navigate(commands: any[]): Promise<boolean> {
    console.log('📍 NavigationService - Navegación programática iniciada');
    this.markProgrammaticNavigation();
    return this.router.navigate(commands);
  }

  cleanup(): void {
    this.unlockBrowserNavigation();
  }
}