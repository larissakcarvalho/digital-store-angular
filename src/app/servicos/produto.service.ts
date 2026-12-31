import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Produto, ProdutoRequisicao } from '../modelos/produto';

// Serviço de produtos: toda conversa HTTP com /produtos mora aqui.
//
// Serviço é o conceito novo de verdade pra quem vem do React: em vez de cada
// tela chamar fetch/axios por conta própria, existe uma classe única,
// injetada pelo Angular onde for pedida (injeção de dependência), que sabe
// as URLs e os tipos. Tela pede "lista os produtos"; quem sabe o endereço
// é o serviço. Trocar a API (Java -> .NET) é trocar a URL base num lugar só.
//
// Os métodos devolvem Observable (RxJS), não Promise: é o padrão do
// HttpClient. Quem chama faz subscribe — ou usa o pipe async no template,
// que assina e desassina sozinho.
@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/produtos`;

  /** GET /produtos — vitrine pública. */
  listar(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.base);
  }

  /** GET /produtos/{id} — detalhe público; id inexistente volta 404. */
  detalhar(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.base}/${id}`);
  }

  /** POST /produtos — só admin (o token vai pelo interceptor). */
  criar(dados: ProdutoRequisicao): Observable<Produto> {
    return this.http.post<Produto>(this.base, dados);
  }

  /** PUT /produtos/{id} — substituição inteira, só admin. */
  atualizar(id: number, dados: ProdutoRequisicao): Observable<Produto> {
    return this.http.put<Produto>(`${this.base}/${id}`, dados);
  }

  /** DELETE /produtos/{id} — 204 sem corpo, só admin. */
  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
