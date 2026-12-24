import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const exigeLogin: CanActivateFn = () =>
  inject(AuthService).logado || inject(Router).createUrlTree(['/login']);

export const soDeslogado: CanActivateFn = () =>
  !inject(AuthService).logado || inject(Router).createUrlTree(['/']);
