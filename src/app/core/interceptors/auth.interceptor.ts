// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Obtener el token actual
  const authToken = authService.getToken();
  
  let authReq = req;

  // Si hay token y no está expirado, agregarlo al header
  if (authToken && authService.isAuthenticated()) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${authToken}`)
    });
    console.log('🔐 Token agregado a la solicitud');
  } else if (authToken && !authService.isAuthenticated()) {
    // Token expirado, limpiar y redirigir
    console.log('❌ Token expirado en interceptor');
    authService.logout();
  }

  return next(authReq);
};