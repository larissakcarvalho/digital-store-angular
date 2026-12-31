import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatarPreco, precoFinal, Produto } from '../../modelos/produto';
import { mensagemDeErro } from '../../servicos/erro-api';
import { ProdutoService } from '../../servicos/produto.service';

// Detalhe do produto: GET /produtos/{id}, com o id vindo da rota.
//
// O id chega como input() porque a rota foi configurada com
// withComponentInputBinding() — nada de assinar ActivatedRoute na mão pra
// pegar parâmetro, que era o jeito antigo (e o useParams do React).
// Tamanho escolhido é estado local da tela; compra de verdade está fora do
// escopo, igual à loja atual — o botão deixa isso claro em vez de fingir.
@Component({
  selector: 'app-detalhe',
  imports: [RouterLink],
  templateUrl: './detalhe.html',
  styleUrl: './detalhe.css',
})
export class Detalhe {
  private readonly produtosService = inject(ProdutoService);

  /** Id da rota /produto/:id, já convertido pra número. */
  readonly id = input.required<number, string>({ transform: (valor) => Number(valor) });

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly produto = signal<Produto | null>(null);
  protected readonly tamanhoEscolhido = signal<string | null>(null);

  protected readonly preco = computed(() => {
    const p = this.produto();
    return p ? formatarPreco(precoFinal(p)) : '';
  });
  protected readonly precoAntigo = computed(() => {
    const p = this.produto();
    return p ? formatarPreco(p.preco) : '';
  });

  constructor() {
    // O input de rota já vem pronto na construção do componente.
    queueMicrotask(() => this.carregar());
  }

  private carregar(): void {
    this.produtosService.detalhar(this.id()).subscribe({
      next: (produto) => {
        this.produto.set(produto);
        this.tamanhoEscolhido.set(produto.tamanhos[0] ?? null);
        this.carregando.set(false);
      },
      error: (erro: unknown) => {
        this.erro.set(mensagemDeErro(erro));
        this.carregando.set(false);
      },
    });
  }
}
