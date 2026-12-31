import { Component, computed, inject, signal } from '@angular/core';
import { CartaoProduto } from '../../componentes/cartao-produto/cartao-produto';
import { Produto } from '../../modelos/produto';
import { mensagemDeErro } from '../../servicos/erro-api';
import { ProdutoService } from '../../servicos/produto.service';

// Vitrine: lista o catálogo que vem da API Java (GET /produtos).
//
// Estado da tela em signals (carregando / erro / produtos / busca): quando
// um signal muda, só o pedaço do template que lê ele redesenha — é a mesma
// ideia do useState, sem a função de set separada. A busca filtra no cliente
// porque o catálogo é pequeno; se crescer, vira parâmetro da API.
@Component({
  selector: 'app-vitrine',
  imports: [CartaoProduto],
  templateUrl: './vitrine.html',
  styleUrl: './vitrine.css',
})
export class Vitrine {
  private readonly produtosService = inject(ProdutoService);

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly busca = signal('');

  protected readonly visiveis = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    if (!termo) {
      return this.produtos();
    }
    return this.produtos().filter((p) =>
      `${p.nome} ${p.descricao ?? ''}`.toLowerCase().includes(termo),
    );
  });

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.produtosService.listar().subscribe({
      next: (produtos) => {
        this.produtos.set(produtos);
        this.carregando.set(false);
      },
      error: (erro: unknown) => {
        this.erro.set(mensagemDeErro(erro));
        this.carregando.set(false);
      },
    });
  }

  protected aoBuscar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }
}
