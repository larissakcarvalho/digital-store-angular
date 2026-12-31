// Modelos do catálogo — espelham os DTOs da API Java
// (ProdutoResposta / ProdutoRequisicao), campo a campo.
//
// Interface em TypeScript é contrato de compilação: se a API mudar um campo
// e o front não acompanhar, o erro aparece no build, não na tela da cliente.
// No front em React esses tipos também existiam; a diferença é que aqui eles
// são a fronteira oficial entre o serviço HTTP e as telas.

/** Produto como a API devolve (GET /produtos e GET /produtos/{id}). */
export interface Produto {
  id: number;
  nome: string;
  slug: string;
  descricao: string | null;
  preco: number;
  /** Zero = sem promoção, igual à regra da API. */
  precoComDesconto: number;
  emPromocao: boolean;
  estoque: number;
  imagem: string | null;
  tamanhos: string[];
}

/**
 * Produto como o admin envia (POST/PUT /produtos).
 * Sem id nem emPromocao: id quem gera é o banco e promoção é derivada
 * do preço com desconto — o mesmo desenho do DTO de entrada da API.
 */
export interface ProdutoRequisicao {
  nome: string;
  slug: string;
  descricao: string;
  preco: number;
  precoComDesconto: number;
  estoque: number;
  imagem: string;
  tamanhos: string[];
}

/** Preço que a cliente paga: o com desconto quando há promoção. */
export function precoFinal(produto: Produto): number {
  return produto.emPromocao ? produto.precoComDesconto : produto.preco;
}

/** Formata em real brasileiro: 299.9 -> "R$ 299,90". */
export function formatarPreco(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
