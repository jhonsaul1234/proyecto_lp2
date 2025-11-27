import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { PublicComponent } from './layouts/public/public.component';
import { HomeComponent } from './pages/home/home.component';
import { CanchasComponent } from './pages/canchas/canchas.component';
import { ReservaComponent } from './pages/reserva/reserva.component';
import { authChildGuard, authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    component: PublicComponent,
    children: [
      {
        path: '',
        redirectTo: '/inicio',
        pathMatch: 'full',
      },
      {
        path: 'inicio',
        component: HomeComponent,
      },
      {
        path: 'canchas',
        component: CanchasComponent,
      },
      {
        path: 'reserva',
        component: ReservaComponent,
      },
    ],
  },
  {
    path: 'admin',
    component: FullComponent,
    canActivate: [authGuard, adminGuard],
    canActivateChild: [authChildGuard],
    children: [
      {
        path: '',
        redirectTo: '/admin/dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent
          ),
      },
      {
        path: 'reservas',
        loadComponent: () =>
          import('./pages/admin-reservas/admin-reservas.component').then(
            (m) => m.AdminReservasComponent
          ),
      },
      {
        path: 'eventos',
        loadComponent: () =>
          import('./pages/admin-eventos/admin-eventos.component').then(
            (m) => m.AdminEventosComponent
          ),
      },
      {
        path: 'canchas',
        loadComponent: () =>
          import('./pages/admin-canchas/admin-canchas.component').then(
            (m) => m.AdminCanchasComponent
          ),
      },
    ],
  },
  {
    path: '',
    component: BlankComponent,
    children: [
      {
        path: 'authentication',
        loadChildren: () =>
          import('./pages/authentication/authentication.routes').then(
            (m) => m.AuthenticationRoutes
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/inicio',
  },
];
