import { HttpErrorResponse } from '@angular/common/http';

// Traduz o erro da API pra uma frase que a pessoa entende.
//
// A API Java responde erro padronizado: { mensagem } e, na validação,
// também { campos: { nome: "nome é obrigatório", ... } }. Aqui a gente
// aproveita a mensagem dela quando existe e só inventa texto quando a API
// nem respondeu (fora do ar, rede caiu) — nada de "erro desconhecido"
// quando o servidor explicou direitinho o que houve.
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof HttpErrorResponse) {
    const corpo = erro.error as { mensagem?: string; campos?: Record<string, string> } | null;
    if (corpo?.campos && Object.keys(corpo.campos).length > 0) {
      return Object.values(corpo.campos).join(' ');
    }
    if (corpo?.mensagem) {
      return corpo.mensagem;
    }
    if (erro.status === 0) {
      return 'Não consegui falar com a API. Ela está no ar?';
    }
    if (erro.status === 401) {
      return 'E-mail ou senha incorretos.';
    }
    if (erro.status === 403) {
      return 'Sua conta não tem permissão pra isso.';
    }
    if (erro.status === 404) {
      return 'Não encontrei o que você procura.';
    }
  }
  return 'Algo deu errado. Tenta de novo em instantes.';
}
