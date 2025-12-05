// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { DashboardComponent } from './features/dashboard/dashboard.component';

export const routes: Routes = [
  // ============================================
  // RUTA RAÍZ - HOME PÚBLICO (sin AuthGuard)
  // ============================================
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/pages/home/home.component').then(
        (m) => m.HomeComponent
      ),
    pathMatch: 'full',
  },

  // ============================================
  // RUTAS PÚBLICAS (sin autenticación)
  // ============================================
  {
    path: 'home',
    loadComponent: () =>
      import('./features/dashboard/pages/home/home.component').then(
        (m) => m.HomeComponent
      ),
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/pages/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },

  // ============================================
  // RUTAS PRIVADAS (requieren autenticación)
  // ============================================
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard], // ← SOLO el dashboard tiene AuthGuard
    children: [
      {
        path: '',
        redirectTo: 'principal',
        pathMatch: 'full',
      },
      {
        path: 'principal',
        loadComponent: () =>
          import(
            './features/dashboard/pages/principal/principal.component'
          ).then((m) => m.PrincipalComponent),
      },
      {
        path: 'directiv',
        loadComponent: () =>
          import('./features/dashboard/pages/directiv/directiv.component').then(
            (m) => m.DirectivComponent
          ),
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/dashboard/pages/events/events.component').then(
            (m) => m.EventsComponent
          ),
      },
      {
        path: 'team',
        loadComponent: () =>
          import('./features/dashboard/pages/team/team.component').then(
            (m) => m.TeamComponent
          ),
      },
    ],
  },

  {
    path: '**',
    redirectTo: '', // ← Redirige al Home público
  },
];
