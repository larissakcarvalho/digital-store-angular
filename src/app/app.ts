import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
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

  protected sair(): void {
    this.auth.sair();
    void this.router.navigateByUrl('/');
  }
}
