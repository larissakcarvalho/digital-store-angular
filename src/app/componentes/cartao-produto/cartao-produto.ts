import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatarPreco, precoFinal, Produto } from '../../modelos/produto';

// Cartão de produto da vitrine.
//
// @Input virou input() (signal de entrada) nas versões novas do Angular:
// a tela mãe passa [produto]="..." e o cartão só exibe — não busca nada,
// não decide nada. É o mesmo desenho de um componente burro no React,
// com a diferença de que a entrada é tipada e obrigatória.
@Component({
  selector: 'app-cartao-produto',
  imports: [RouterLink],
  templateUrl: './cartao-produto.html',
  styleUrl: './cartao-produto.css',
})
export class CartaoProduto {
  readonly produto = input.required<Produto>();

  protected readonly preco = computed(() => formatarPreco(precoFinal(this.produto())));
  protected readonly precoAntigo = computed(() => formatarPreco(this.produto().preco));
  protected readonly desconto = computed(() => {
    const p = this.produto();
    return p.emPromocao ? Math.round((1 - p.precoComDesconto / p.preco) * 100) : 0;
  });
}
