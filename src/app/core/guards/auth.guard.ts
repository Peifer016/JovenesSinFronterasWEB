// core/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  async canActivate(route: ActivatedRouteSnapshot): Promise<boolean> {
    await this.authService.waitForInitialization();

    const isAuthenticated = this.authService.isAuthenticated();
    const isLoginRoute = route.routeConfig?.path === 'login';
    const isDashboardRoute = route.routeConfig?.path === 'dashboard';

    console.log('🛡️ AuthGuard - Verificando:', {
      ruta: route.routeConfig?.path,
      autenticado: isAuthenticated,
      urlCompleta: route.url.join('/'),
    });

    if (isAuthenticated) {
      // Si está autenticado y trata de ir a login, redirigir al dashboard
      if (isLoginRoute) {
        this.router.navigate(['/dashboard']);
        return false;
      }
      return true;
    } else {
      // Si NO está autenticado
      if (isLoginRoute) {
        return true; // Permitir acceso a login
      } else {
        // Redirigir a login para cualquier otra ruta
        console.log('🛡️ AuthGuard - Redirigiendo a login');
        this.router.navigate(['/login']);
        return false;
      }
    }
  }
}
