import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Guard da rota /admin: só entra quem está logada como ADMIN.
//
// Guard é a "porta" da rota no Angular — roda antes da tela abrir. Quem não
// é admin cai no login. Isto é conveniência de interface, não segurança:
// a proteção de verdade é a API recusar escrita sem papel ADMIN (403).
export const guardAdmin: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.ehAdmin() ? true : router.createUrlTree(['/entrar']);
};
