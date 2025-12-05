// src/app/features/auth/services/auth.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
} from '../../models/auth.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isInitialized = new BehaviorSubject<boolean>(false);

  constructor(private apiService: ApiService, private router: Router) {
    this.initializeAuthState();
  }

  // ==================== INICIALIZACIÓN ====================

  private initializeAuthState(): void {
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      const user: User = JSON.parse(userStr);
      this.currentUserSubject.next(user);
      console.log('🔄 Sesión restaurada al inicializar');
    }

    this.isInitialized.next(true);
  }

  // ==================== MÉTODOS PRINCIPALES ====================

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>('/Auth/login', credentials).pipe(
      tap((response) => {
        console.log('🔐 Login exitoso');
        this.handleLoginSuccess(response);
      })
    );
  }

  logout(): void {
    console.log('🚪 Cerrando sesión...');
    this.cleanupAuthData();
    this.router.navigate(['/home']);
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>('/Auth/register', userData).pipe(
      tap((response) => {
        this.handleLoginSuccess(response);
      })
    );
  }

  // ==================== VERIFICACIÓN DE AUTENTICACIÓN ====================

  isAuthenticated(): boolean {
    // Esperar a que el servicio esté inicializado
    if (!this.isInitialized.value) {
      return false;
    }

    const token = this.getToken();
    const user = this.currentUserSubject.value;

    console.log('🔍 Verificando autenticación:', {
      token: !!token,
      user: !!user,
    });

    // Solo verifica si existe token y usuario
    return !!token && !!user;
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // ==================== MÉTODOS PRIVADOS ====================

  private handleLoginSuccess(apiResponse: AuthResponse): void {
    const token = apiResponse.data.token;
    const usuarioId = apiResponse.data.usuarioId;
    const nombrePersona = apiResponse.data.nombrePersona;

    // Crear objeto usuario sin información de expiración
    const user: User = {
      id: usuarioId.toString(),
      name: nombrePersona,
      email: this.extractEmailFromToken(token),
    };

    // Guardar en localStorage (SOLO token y usuario)
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));

    // Actualizar estado
    this.currentUserSubject.next(user);

    console.log('✅ Nueva sesión almacenada - ID Usuario:', usuarioId);
    console.log('👤 Usuario:', nombrePersona);
  }

  private cleanupAuthData(): void {
    // Limpiar localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    // Limpiar estado
    this.currentUserSubject.next(null);

    console.log('🧹 Datos de autenticación limpiados');
  }

  private extractEmailFromToken(token: string): string {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(
        payload.replace(/-/g, '+').replace(/_/g, '/')
      );
      const tokenData = JSON.parse(decodedPayload);
      return (
        tokenData[
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'
        ] || ''
      );
    } catch (error) {
      console.error('❌ Error extrayendo email del token:', error);
      return '';
    }
  }

  // ==================== MÉTODOS DE UTILIDAD ====================

  waitForInitialization(): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.isInitialized.value) {
        resolve(true);
      } else {
        const subscription = this.isInitialized.subscribe((initialized) => {
          if (initialized) {
            subscription.unsubscribe();
            resolve(true);
          }
        });
      }
    });
  }
}
