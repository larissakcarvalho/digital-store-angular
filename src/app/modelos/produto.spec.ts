import { formatarPreco, precoFinal, Produto } from './produto';

// Testes das regras puras do modelo: preço final e formatação.
// São as mesmas regras da API (promoção só com desconto positivo),
// conferidas aqui pra tela nunca mostrar preço diferente do servidor.
const base: Produto = {
  id: 1,
  nome: 'Tênis Urban Classic',
  slug: 'tenis-urban-classic',
  descricao: 'O clássico.',
  preco: 399.9,
  precoComDesconto: 299.9,
  emPromocao: true,
  estoque: 20,
  imagem: null,
  tamanhos: ['38', '39'],
};

describe('precoFinal', () => {
  it('usa o preço com desconto quando há promoção', () => {
    expect(precoFinal(base)).toBe(299.9);
  });

  it('usa o preço cheio sem promoção', () => {
    expect(precoFinal({ ...base, emPromocao: false, precoComDesconto: 0 })).toBe(399.9);
  });
});

describe('formatarPreco', () => {
  it('formata em real brasileiro', () => {
    // O espaço depois de R$ pode ser comum ou inquebrável conforme o ICU.
    expect(formatarPreco(299.9).replace(/\u00a0/g, ' ')).toBe('R$ 299,90');
  });
});
