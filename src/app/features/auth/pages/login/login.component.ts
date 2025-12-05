// src/app/features/auth/pages/login/login.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NavigationService } from '../../../../core/services/navigation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthResponse } from '../../../../models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private navigationService: NavigationService
  ) {
    this.loginForm = this.fb.group({
      nombreUsuario: ['', [Validators.required]],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit() {
    // ELIMINADO: La redirección automática causa problemas con la navegación
    // El authGuard ya se encarga de redirigir si es necesario
    console.log('🔐 LoginComponent - Listo para autenticación');
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const credentials = {
        nombreUsuario: this.loginForm.value.nombreUsuario,
        contrasena: this.loginForm.value.contrasena,
      };

      console.log('🔐 Intentando login...');

      this.authService.login(credentials).subscribe({
        next: (response: AuthResponse) => {
          this.isLoading = false;
          console.log('✅ Respuesta del login:', response);

          if (response.success) {
            console.log('🎉 Login exitoso!');

            // Pequeño delay para asegurar que los datos se guarden
            setTimeout(() => {
              console.log(
                '🔐 Verificando autenticación:',
                this.authService.isAuthenticated()
              );
              console.log(
                '🗝️ Token:',
                this.authService.getToken() ? 'PRESENTE' : 'AUSENTE'
              );

              // Navegar al dashboard
              this.router
                .navigate(['/dashboard'])
                .then((success: boolean) => {
                  if (success) {
                    console.log('✅ Navegación exitosa al dashboard');
                  } else {
                    console.error('❌ Falló la navegación al dashboard');
                    // Forzar navegación como fallback
                    window.location.href = '/dashboard';
                  }
                })
                .catch((error: any) => {
                  console.error('💥 Error en navegación:', error);
                  // Fallback
                  window.location.href = '/dashboard';
                });
            }, 100);
          } else {
            this.errorMessage = response.message || 'Error en el login';
            console.log('❌ Login fallido:', this.errorMessage);
          }
        },
        error: (error: any) => {
          this.isLoading = false;
          console.error('💥 Error en login:', error);
          this.errorMessage = error.error?.message || 'Error de conexión';
        },
      });
    } else {
      this.errorMessage = 'Por favor completa todos los campos correctamente';
    }
  }

  signInWithGoogle(): void {
    console.log('Sign in with Google');
  }

  signInWithGithub(): void {
    console.log('Sign in with GitHub');
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}