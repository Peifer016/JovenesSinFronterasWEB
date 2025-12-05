// src/app/models/auth.model.ts
export interface LoginRequest {
  nombreUsuario: string;
  contrasena: string;
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  direccion: string;
  contrasena: string;
}

export interface AuthResponse {
  data: {
    token: string;
    usuarioId: number;
    nombrePersona: string;
    expira: number;
  };
  success: boolean;
  message: string;
  errorMessage: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  expira?: number;
}
