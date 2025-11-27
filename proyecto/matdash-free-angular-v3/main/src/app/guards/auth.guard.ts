import { CanActivateFn, CanActivateChildFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../providers/services/auth/auth.service';

const canActivateLogic = (requestedUrl: string | null = null): boolean => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/authentication/side-login'], {
    queryParams: { returnUrl: requestedUrl ?? '/admin' },
  });
  return false;
};

export const authGuard: CanActivateFn = (_route, state) => {
  return canActivateLogic(state.url);
};

export const authChildGuard: CanActivateChildFn = (_childRoute, state) => {
  return canActivateLogic(state.url);
};

