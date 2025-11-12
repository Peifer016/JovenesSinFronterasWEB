// src/app/features/auth/services/auth.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(
    this.getStoredUser()
  );
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private apiService: ApiService) {}

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>('/Auth/login', credentials).pipe(
      tap((response) => {
        console.log('Login response:', response);
        this.storeAuthData(response);
      })
    );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>('/Auth/register', userData).pipe(
      tap((response) => {
        console.log('Register response:', response);
        this.storeAuthData(response);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private storeAuthData(apiResponse: AuthResponse): void {
  const token = apiResponse.data.token;
  const usuarioId = apiResponse.data.usuarioId;
  const expiraUTC = new Date(apiResponse.data.expira);
  const expiraPeru = new Date(expiraUTC.getTime() - (5 * 60 * 60 * 1000));

  localStorage.setItem('authToken', token);
  
  // Crear objeto User
  const user: User = {
    id: usuarioId,
    name: this.extractNameFromToken(token),
    email: this.extractEmailFromToken(token),
    expira: expiraPeru.toISOString()
  };
  
  localStorage.setItem('user', JSON.stringify(user));
  this.currentUserSubject.next(user);
}

private extractNameFromToken(token: string): string {
  try {
    const payload = token.split('.')[1];
    const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const tokenData = JSON.parse(decodedPayload);
    return tokenData['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'Usuario';
  } catch (error) {
    return 'Usuario';
  }
}

private extractEmailFromToken(token: string): string {
  try {
    const payload = token.split('.')[1];
    const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const tokenData = JSON.parse(decodedPayload);
    return tokenData['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || '';
  } catch (error) {
    return '';
  }
}

  private getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
}
