import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

// Interceptor: anexa "Authorization: Bearer <token>" em toda chamada à API.
//
// É o equivalente ao interceptor do axios no front em React, só que
// registrado uma vez no app.config e valendo pra todos os serviços —
// nenhuma tela precisa lembrar de mandar o token na mão. Sem token (vitrine
// pública), a requisição segue do jeito que está.
export const interceptorToken: HttpInterceptorFn = (requisicao, proximo) => {
  const token = inject(AuthService).token();
  if (!token) {
    return proximo(requisicao);
  }
  return proximo(
    requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }),
  );
};
