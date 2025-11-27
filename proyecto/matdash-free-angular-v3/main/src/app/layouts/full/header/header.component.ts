import {
  Component,
  Output,
  EventEmitter,
  Input,
  ViewEncapsulation,
} from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../../providers/services/auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [
    RouterModule,
    CommonModule,
    NgScrollbarModule,
    TablerIconsModule,
    MaterialModule,
    MatBadgeModule
  ],
  templateUrl: './header.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class HeaderComponent {
  @Input() showToggle = true;
  @Input() toggleChecked = false;
  @Output() toggleMobileNav = new EventEmitter<void>();

  constructor(private authService: AuthService, private router: Router) {}

  get userDisplayName(): string {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return 'Usuario';
    }
    const fullName = `${user.nombre ?? ''} ${user.apellido ?? ''}`.trim();
    return fullName || user.username || 'Usuario';
  }

  get userEmail(): string {
    return this.authService.getCurrentUser()?.email ?? '';
  }

  get userInitials(): string {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return 'U';
    }
    const initials = `${(user.nombre ?? user.username ?? 'U').charAt(0)}${(user.apellido ?? '').charAt(0)}`.toUpperCase();
    return initials || 'U';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/authentication/side-login']);
  }
}