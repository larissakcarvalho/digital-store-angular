import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, timeout, TimeoutError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

// Interceptor da API: token só pra API, timeout e sessão derrubada no 401.
//
// - Escopo: o Authorization só vai para URLs da API (apiBaseUrl). Antes ia
//   em toda requisição HTTP — a primeira chamada futura a um serviço
//   externo levaria o token junto.
// - Timeout de 12s: API pendurada não deixa a tela em "Carregando…" para
//   sempre; vira erro tratável pelas telas.
// - 401 fora das rotas de entrada: token vencido/revogado no meio do uso
//   derruba a sessão e volta ao login, em vez de mensagem genérica com a
//   interface achando que ainda está logada. 401 no próprio login/cadastro
//   é só "credencial errada" e não redireciona (já estamos na tela).
const TEMPO_LIMITE_MS = 12_000;

function ehDaApi(requisicao: HttpRequest<unknown>): boolean {
  const base = environment.apiBaseUrl.replace(/\/+$/, '');
  return requisicao.url === base || requisicao.url.startsWith(`${base}/`);
}

export const interceptorToken: HttpInterceptorFn = (requisicao, proximo) => {
  if (!ehDaApi(requisicao)) {
    return proximo(requisicao);
  }
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const comToken = token
    ? requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : requisicao;
  const ehEntrada = /\/auth\/(login|cadastro)$/.test(requisicao.url);
  return proximo(comToken).pipe(
    timeout(TEMPO_LIMITE_MS),
    catchError((erro: unknown) => {
      if (erro instanceof TimeoutError) {
        // Status 0 = "não consegui falar com a API" no mensagemDeErro.
        return throwError(
          () => new HttpErrorResponse({ status: 0, url: requisicao.url }),
        );
      }
      if (erro instanceof HttpErrorResponse && erro.status === 401 && !ehEntrada) {
        auth.sair();
        void router.navigateByUrl('/entrar');
      }
      return throwError(() => erro);
    }),
  );
};
