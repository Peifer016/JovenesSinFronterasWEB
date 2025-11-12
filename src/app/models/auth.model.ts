// src/app/models/auth.model.ts
export interface LoginRequest {
  nombreUsuario: string;
  contrasena: string;
}

export interface RegisterRequest {
  nombre : string;
  apellido : string;
  email : string;
  telefono : string;
  direccion : string;
  nombreUsuario : string;
  contrasena : string;
}

export interface AuthResponse {
  data: {
    token: string;
    usuarioId: number;
    expira: string;
  };
  success: boolean;
  message: string;
  errorMessage: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  expira: string;
}