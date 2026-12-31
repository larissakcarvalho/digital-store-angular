import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Sessao, TokenResposta } from '../modelos/usuario';

// Serviço de autenticação: guarda o JWT e sabe quem está logada.
//
// O token fica no sessionStorage (igual ao front em React: fechar a aba
// encerra o login) e a sessão vira um
// signal: qualquer tela que ler sessao() reage sozinha quando a pessoa entra
// ou sai, sem precisar de estado global montado na mão. O papel lido do
// token serve só pra montar a interface (mostrar o menu Admin); a API
// confere a assinatura e o papel de verdade a cada chamada de escrita.
const CHAVE_TOKEN = 'digital-store-token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/auth`;

  /** Sessão atual, ou null se ninguém está logada. */
  readonly sessao = signal<Sessao | null>(this.lerSessaoSalva());

  /** Atalho pras telas e pro guard de rota do admin. */
  readonly ehAdmin = computed(() => this.sessao()?.papel === 'ADMIN');

  /** POST /auth/cadastro — cria cliente (nunca admin) e já entra. */
  cadastrar(nome: string, email: string, senha: string): Observable<TokenResposta> {
    return this.http
      .post<TokenResposta>(`${this.base}/cadastro`, { nome, email, senha })
      .pipe(tap((resposta) => this.guardarToken(resposta.token)));
  }

  /** POST /auth/login — erro genérico 401 se e-mail ou senha falharem. */
  entrar(email: string, senha: string): Observable<TokenResposta> {
    return this.http
      .post<TokenResposta>(`${this.base}/login`, { email, senha })
      .pipe(tap((resposta) => this.guardarToken(resposta.token)));
  }

  /** Sai da conta: apaga o token e a sessão volta a null. */
  sair(): void {
    sessionStorage.removeItem(CHAVE_TOKEN);
    this.sessao.set(null);
  }

  /**
   * Token cru pro interceptor anexar no cabeçalho Authorization — só se
   * ainda válido: token vencido/sem exp é descartado aqui em vez de ser
   * enviado e voltar 401 da API.
   */
  token(): string | null {
    const token = sessionStorage.getItem(CHAVE_TOKEN);
    if (!token) return null;
    if (!this.decodificar(token)) {
      this.sair();
      return null;
    }
    return token;
  }

  private guardarToken(token: string): void {
    sessionStorage.setItem(CHAVE_TOKEN, token);
    this.sessao.set(this.decodificar(token));
  }

  private lerSessaoSalva(): Sessao | null {
    const token = sessionStorage.getItem(CHAVE_TOKEN);
    return token ? this.decodificar(token) : null;
  }

  /**
   * Lê as claims do JWT (a parte do meio, em base64url) sem conferir a
   * assinatura — conferir é trabalho da API. Token vencido ou ilegível
   * conta como "ninguém logada", pra tela não mostrar sessão fantasma.
   */
  private decodificar(token: string): Sessao | null {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      // atob devolve bytes; TextDecoder reconstrói o UTF-8 (nome com acento).
      const texto = new TextDecoder().decode(
        Uint8Array.from(json, (c) => c.charCodeAt(0)),
      );
      const claims = JSON.parse(texto) as {
        sub?: string;
        nome?: string;
        papel?: string;
        exp?: number;
      };
      // exp é obrigatório: as APIs sempre emitem, então token sem prazo
      // não vira sessão eterna no front.
      if (!claims.sub || !claims.exp || claims.exp * 1000 < Date.now()) {
        return null;
      }
      return {
        nome: claims.nome ?? claims.sub,
        email: claims.sub,
        papel: claims.papel === 'ADMIN' ? 'ADMIN' : 'CLIENTE',
      };
    } catch {
      return null;
    }
  }
}
