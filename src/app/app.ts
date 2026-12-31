import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './servicos/auth.service';

// Casca da aplicação: cabeçalho com navegação + o espaço onde cada rota
// renderiza (<router-outlet>, o equivalente ao <Outlet> do React Router).
//
// O cabeçalho lê a sessão do AuthService (signal): entrou, o menu muda
// sozinho — nome, link Admin pra quem é admin, botão Sair. Nenhuma tela
// precisa avisar o cabeçalho de nada.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    // Na troca de rota, o foco vai para o título da nova página (leitor de
    // tela e teclado não ficam presos no link clicado). A primeira carga
    // é poupada para não roubar o foco de quem acabou de abrir o site.
    let primeiraCarga = true;
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (primeiraCarga) {
          primeiraCarga = false;
          return;
        }
        // Espera a nova página renderizar antes de procurar o título.
        setTimeout(() => {
          const titulo = document.querySelector('main h1');
          if (titulo instanceof HTMLElement) {
            titulo.setAttribute('tabindex', '-1');
            titulo.focus({ preventScroll: true });
          }
        });
      });
  }

  protected sair(): void {
    this.auth.sair();
    void this.router.navigateByUrl('/');
  }
}
