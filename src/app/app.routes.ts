import { Routes } from '@angular/router';
import { guardAdmin } from './servicos/guard-admin';

// Rotas da loja. Cada página é carregada sob demanda (loadComponent):
// quem só visita a vitrine não baixa o código do admin — o equivalente ao
// lazy loading de rotas no React Router.
export const routes: Routes = [
  {
    path: '',
    title: 'Digital Store',
    loadComponent: () => import('./paginas/vitrine/vitrine').then((m) => m.Vitrine),
  },
  {
    path: 'produto/:id',
    title: 'Produto · Digital Store',
    loadComponent: () => import('./paginas/detalhe/detalhe').then((m) => m.Detalhe),
  },
  {
    path: 'entrar',
    title: 'Entrar · Digital Store',
    loadComponent: () => import('./paginas/entrar/entrar').then((m) => m.Entrar),
  },
  {
    path: 'cadastro',
    title: 'Criar conta · Digital Store',
    loadComponent: () => import('./paginas/cadastro/cadastro').then((m) => m.Cadastro),
  },
  {
    path: 'admin',
    title: 'Admin · Digital Store',
    canActivate: [guardAdmin],
    loadComponent: () => import('./paginas/admin/admin').then((m) => m.Admin),
  },
  { path: '**', redirectTo: '' },
];
