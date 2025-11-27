import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../providers/services/auth/auth.service';

@Component({
  selector: 'app-public',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './public.component.html',
  styleUrl: './public.component.scss'
})
export class PublicComponent {
  menuItems = [
    { label: 'Inicio', route: '/inicio' },
    { label: 'Canchas', route: '/canchas' },
    { label: 'Reserva', route: '/reserva' }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  goToLogin(): void {
    this.router.navigate(['/authentication/side-login']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/inicio']);
  }
}

