import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RegisterRequest } from '../../../../models/auth.model';
import { AuthService } from '../../../../core/services/auth.service';
import { NavigationService } from '../../../../core/services/navigation.service';

@Component({
  selector: 'app-register',
  standalone: true, // ← Componente standalone
  imports: [
    CommonModule,
    ReactiveFormsModule, // ← Importar ReactiveFormsModule
    RouterModule, // ← Para routerLink
  ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private navigationService: NavigationService
  ) {
    this.registerForm = this.fb.group(
      {
        nombre: ['', [Validators.required, Validators.minLength(2)]],
        apellido: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        telefono: ['', [Validators.pattern('^[0-9+\\-\\s]+$')]],
        direccion: [''],
        contrasena: ['', [Validators.required, Validators.minLength(6)]],
        confirmarContrasena: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  ngOnInit() {}

  // Validador personalizado para confirmar contraseña
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('contrasena');
    const confirmPassword = form.get('confirmarContrasena');

    if (
      password &&
      confirmPassword &&
      password.value !== confirmPassword.value
    ) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      // Preparar datos para el servicio
      const userData: RegisterRequest = {
        nombre: this.registerForm.get('nombre')?.value,
        apellido: this.registerForm.get('apellido')?.value,
        email: this.registerForm.get('email')?.value,
        telefono: this.registerForm.get('telefono')?.value || undefined,
        direccion: this.registerForm.get('direccion')?.value || undefined,
        contrasena: this.registerForm.get('contrasena')?.value,
      };

      // Llamar al servicio de registro
      this.authService.register(userData).subscribe({
        next: (response) => {
          this.isLoading = false;
          console.log('Registro exitoso:', response);

          // Mostrar mensaje de éxito
          this.errorMessage = '';

          // Redirigir al login o dashboard según tu lógica
          this.router.navigate(['/login'], {
            queryParams: { registered: 'true' },
          });
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error en registro:', error);

          // Manejar diferentes tipos de errores
          if (error.status === 400) {
            this.errorMessage =
              'Datos inválidos. Por favor verifica la información.';
          } else if (error.status === 409) {
            this.errorMessage = 'El usuario o email ya existe.';
          } else if (error.status === 0) {
            this.errorMessage = 'Error de conexión. Verifica tu internet.';
          } else {
            this.errorMessage =
              error.error?.message ||
              'Error en el servidor. Intenta más tarde.';
          }
        },
        complete: () => {
          this.isLoading = false;
        },
      });
    } else {
      this.markFormGroupTouched();
      this.errorMessage =
        'Por favor, completa todos los campos requeridos correctamente.';
    }
  }

  signUpWithGoogle(): void {
    console.log('Registro con Google');
    // Implementar lógica de Google OAuth
  }

  signUpWithGithub(): void {
    console.log('Registro con GitHub');
    // Implementar lógica de GitHub OAuth
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach((key) => {
      this.registerForm.get(key)?.markAsTouched();
    });
  }

  // Getters para acceder fácilmente a los controles del formulario
  get nombre() {
    return this.registerForm.get('nombre');
  }
  get apellido() {
    return this.registerForm.get('apellido');
  }
  get email() {
    return this.registerForm.get('email');
  }
  get telefono() {
    return this.registerForm.get('telefono');
  }
  get direccion() {
    return this.registerForm.get('direccion');
  }

  get contrasena() {
    return this.registerForm.get('contrasena');
  }
  get confirmarContrasena() {
    return this.registerForm.get('confirmarContrasena');
  }
}
