import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Produto } from '../modelos/produto';
import { ProdutoService } from './produto.service';

// Testes do serviço de produtos com HTTP simulado: nenhuma chamada sai da
// máquina, mas URL, método e corpo são conferidos de verdade — é o contrato
// com a API Java (e, depois, com a .NET) protegido por teste.
describe('ProdutoService', () => {
  let service: ProdutoService;
  let httpMock: HttpTestingController;

  const produto: Produto = {
    id: 1,
    nome: 'Tênis Urban Classic',
    slug: 'tenis-urban-classic',
    descricao: 'O clássico.',
    preco: 399.9,
    precoComDesconto: 299.9,
    emPromocao: true,
    estoque: 20,
    imagem: null,
    tamanhos: ['38'],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProdutoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('lista o catálogo em GET /api/produtos', () => {
    service.listar().subscribe((produtos) => expect(produtos).toEqual([produto]));
    const req = httpMock.expectOne('/api/produtos');
    expect(req.request.method).toBe('GET');
    req.flush([produto]);
  });

  it('detalha em GET /api/produtos/{id}', () => {
    service.detalhar(1).subscribe((p) => expect(p.nome).toBe('Tênis Urban Classic'));
    const req = httpMock.expectOne('/api/produtos/1');
    expect(req.request.method).toBe('GET');
    req.flush(produto);
  });

  it('cria em POST sem id nem emPromocao no corpo', () => {
    const dados = {
      nome: 'Novo',
      slug: 'novo',
      descricao: '',
      preco: 100,
      precoComDesconto: 0,
      estoque: 5,
      imagem: '',
      tamanhos: [],
    };
    service.criar(dados).subscribe();
    const req = httpMock.expectOne('/api/produtos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dados);
    expect(req.request.body.id).toBeUndefined();
    req.flush({ ...produto, ...dados, id: 9, emPromocao: false });
  });

  it('exclui em DELETE /api/produtos/{id}', () => {
    service.excluir(1).subscribe();
    const req = httpMock.expectOne('/api/produtos/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
