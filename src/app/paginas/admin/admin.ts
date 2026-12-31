import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { formatarPreco, Produto, ProdutoRequisicao } from '../../modelos/produto';
import { mensagemDeErro } from '../../servicos/erro-api';
import { ProdutoService } from '../../servicos/produto.service';

// Área de admin: CRUD de produtos consumindo a API Java.
//
// Uma tela só, dois modos: lista do catálogo + formulário que cria (POST)
// ou edita (PUT) conforme um produto esteja selecionado. A rota é protegida
// pelo guardAdmin, mas a segurança de verdade é a API: sem papel ADMIN ela
// responde 403 e a mensagem aparece aqui, sem fingir que salvou.
//
// Validação do formulário espelha o DTO da API (slug só minúsculas/números/
// hífens, preço positivo, estoque >= 0) pra errar rápido no cliente; slug
// repetido (409) e desconto >= preço (400) só a API sabe — e ela explica.
@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly produtosService = inject(ProdutoService);
  private readonly fb = inject(FormBuilder);

  protected readonly carregando = signal(true);
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly produtos = signal<Produto[]>([]);
  /** Produto em edição; null = formulário no modo "novo produto". */
  protected readonly editando = signal<Produto | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(120)]],
    slug: [
      '',
      [
        Validators.required,
        Validators.maxLength(120),
        Validators.pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      ],
    ],
    descricao: ['', [Validators.maxLength(500)]],
    preco: [0, [Validators.required, Validators.min(0.01)]],
    precoComDesconto: [0, [Validators.min(0)]],
    estoque: [0, [Validators.required, Validators.min(0)]],
    imagem: ['', [Validators.maxLength(500)]],
    // Grade como texto separado por vírgula ("38, 39, 40") — simples de
    // editar e de explicar; vira lista na hora de enviar.
    tamanhos: [''],
  });

  constructor() {
    this.carregar();
  }

  protected formatar = formatarPreco;

  protected carregar(): void {
    this.carregando.set(true);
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

  /** Preenche o formulário com o produto escolhido pra edição. */
  protected editar(produto: Produto): void {
    this.editando.set(produto);
    this.erro.set(null);
    this.aviso.set(null);
    this.formulario.reset({
      nome: produto.nome,
      slug: produto.slug,
      descricao: produto.descricao ?? '',
      preco: produto.preco,
      precoComDesconto: produto.precoComDesconto,
      estoque: produto.estoque,
      imagem: produto.imagem ?? '',
      tamanhos: produto.tamanhos.join(', '),
    });
  }

  /** Volta o formulário pro modo "novo produto". */
  protected novo(): void {
    this.editando.set(null);
    this.erro.set(null);
    this.aviso.set(null);
    this.formulario.reset({
      nome: '',
      slug: '',
      descricao: '',
      preco: 0,
      precoComDesconto: 0,
      estoque: 0,
      imagem: '',
      tamanhos: '',
    });
  }

  protected salvar(): void {
    if (this.formulario.invalid || this.salvando()) {
      this.formulario.markAllAsTouched();
      return;
    }
    const dados = this.montarRequisicao();
    const alvo = this.editando();
    this.salvando.set(true);
    this.erro.set(null);
    this.aviso.set(null);

    const chamada = alvo
      ? this.produtosService.atualizar(alvo.id, dados)
      : this.produtosService.criar(dados);

    chamada.subscribe({
      next: (produto) => {
        this.salvando.set(false);
        this.aviso.set(
          alvo ? `“${produto.nome}” atualizado.` : `“${produto.nome}” criado.`,
        );
        this.novo();
        this.carregar();
      },
      error: (erro: unknown) => {
        this.erro.set(mensagemDeErro(erro));
        this.salvando.set(false);
      },
    });
  }

  protected excluir(produto: Produto): void {
    if (!confirm(`Excluir “${produto.nome}” do catálogo?`)) {
      return;
    }
    this.erro.set(null);
    this.aviso.set(null);
    this.produtosService.excluir(produto.id).subscribe({
      next: () => {
        if (this.editando()?.id === produto.id) {
          this.novo();
        }
        this.aviso.set(`“${produto.nome}” excluído.`);
        this.carregar();
      },
      error: (erro: unknown) => this.erro.set(mensagemDeErro(erro)),
    });
  }

  private montarRequisicao(): ProdutoRequisicao {
    const v = this.formulario.getRawValue();
    return {
      nome: v.nome.trim(),
      slug: v.slug.trim(),
      descricao: v.descricao.trim(),
      preco: Number(v.preco),
      precoComDesconto: Number(v.precoComDesconto) || 0,
      estoque: Number(v.estoque),
      imagem: v.imagem.trim(),
      tamanhos: v.tamanhos
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0),
    };
  }
}
