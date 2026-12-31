// Modelos de autenticação — espelham o AuthController da API Java:
// cadastro e login devolvem o mesmo formato, { token }.

/** Resposta única de POST /auth/cadastro e POST /auth/login. */
export interface TokenResposta {
  token: string;
}

/** Papéis que a API reconhece (enum Papel no Java). */
export type Papel = 'CLIENTE' | 'ADMIN';

/**
 * Quem está logada, lido das claims do JWT (sub = e-mail, nome, papel).
 * Ler claim no front é só pra montar a tela (mostrar "Admin", o nome etc.);
 * quem manda de verdade é a API, que confere a assinatura a cada chamada.
 */
export interface Sessao {
  nome: string;
  email: string;
  papel: Papel;
}
