# Digital Store — front em Angular

Front da **Digital Store** refeito em **Angular 22** (componentes standalone,
signals, formulários reativos), consumindo a
[API em Java/Spring](https://github.com/larissakcarvalho/digital-store-api-java).
É a etapa 2 do plano Java → Angular → .NET: a mesma loja que já existia em
React + Node, reescrita nas stacks novas pra provar o combo que as vagas
pedem junto. O front React atual segue intacto em produção.

## O que tem

- **Vitrine** (`/`) — catálogo vindo de `GET /produtos`, com busca no cliente,
  selo de desconto e preço formatado em real.
- **Detalhe** (`/produto/:id`) — produto, tamanhos selecionáveis, estoque.
  Checkout/pagamento fora do escopo, igual à loja atual (o botão diz isso).
- **Entrar / Criar conta** (`/entrar`, `/cadastro`) — formulários reativos
  com validação, consumindo `POST /auth/login` e `POST /auth/cadastro`.
  O JWT fica no `sessionStorage` (fechar a aba encerra o login) e vai só nas chamadas à API, pelo interceptor — que também impõe timeout de 12s e derruba a sessão num 401.
- **Admin** (`/admin`) — CRUD completo de produtos (criar, editar, excluir),
  rota protegida por guard de papel ADMIN. A segurança de verdade é a API:
  sem papel, ela responde 403 e a tela mostra o erro dela.
- **Tema grafite + violeta**, responsivo, com foco visível e textos em pt-BR.
- **Código comentado em pt-BR**, explicando o porquê de cada peça e o
  equivalente no React pra quem vem de lá.

## Como rodar

Pré-requisitos: Node 20+ e a API Java no ar em `http://localhost:8080`
(veja o README dela: `docker compose up -d`, variáveis `JWT_SECRET`,
`ADMIN_EMAIL`, `ADMIN_SENHA`, `mvn spring-boot:run`).

```bash
npm install
npm start          # http://localhost:4200
```

Em desenvolvimento, o front chama `/api/...` e o proxy do Angular
(`proxy.conf.json`) repassa pra API em `localhost:8080` — mesma origem pro
navegador, sem esbarrar em CORS. Publicado em outra origem, a API libera pela allowlist dela (`CORS_ORIGENS`).

## URL base configurável

A URL da API mora num lugar só: `src/environments/environment.ts`
(`apiBaseUrl`). Pra consumir outra API com o mesmo contrato — a versão
.NET da etapa 3, ou uma API publicada — troca esse valor e mais nada:
nenhuma tela ou serviço conhece o endereço. Se a API publicada estiver em
outra origem, ela precisa liberar CORS pro domínio do front.

## Testes e build

```bash
npm test -- --watch=false   # Vitest: modelos, serviços HTTP e casca
npm run build               # build de produção em dist/
```

## Estrutura

```
src/app/
  modelos/       tipos que espelham os DTOs da API (Produto, Sessao…)
  servicos/      ProdutoService, AuthService, interceptor do token,
                 guard do admin e tradução de erros da API
  componentes/   cartão de produto da vitrine
  paginas/       vitrine, detalhe, entrar, cadastro, admin
  app.routes.ts  rotas com lazy loading; /admin atrás do guard
```

## React × Angular (o que mudou pra mim)

| No React eu fazia | No Angular virou |
|---|---|
| `useState` / `useEffect` + fetch na tela | signals + serviço injetado com `HttpClient` |
| axios com interceptor | `HttpInterceptorFn` registrado no `app.config` |
| React Router + `<Outlet>` | rotas declarativas + `<router-outlet>`, lazy por padrão |
| formulário controlado na mão | formulário reativo: modelo e validadores no TypeScript |
| contexto pra sessão | `AuthService` com signal — o cabeçalho reage sozinho |
| `*ngIf`/`*ngFor` dos tutoriais antigos | `@if`/`@for` no template, sintaxe nova |

A maior diferença não é sintaxe: é que o Angular tem opinião forte sobre
onde cada coisa mora (serviço pra HTTP, guard pra rota, interceptor pro
token). Depois que o desenho clica, a tela fica burra — e tela burra é
fácil de testar e de explicar em entrevista.

## Estado

Etapa Angular construída e provada localmente: build de produção verde,
suíte de testes verde e integração viva com a API Java (vitrine com os 8
produtos, login de admin e criação de produto pelo caminho do front).
O repositório está público no GitHub; deploy do front é o passo seguinte. CI roda testes e build a cada push/PR.
