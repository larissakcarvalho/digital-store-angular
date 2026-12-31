import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../servicos/auth.service';
import { mensagemDeErro } from '../../servicos/erro-api';

// Tela de login: formulário reativo consumindo POST /auth/login.
//
// Formulário reativo é o jeito Angular de formulário: o modelo (campos,
// validadores) mora no TypeScript e o template só liga nele com
// formControlName. Validação roda no cliente pra dar retorno rápido, mas
// quem manda é a API — erro dela (401 genérico) aparece na tela do mesmo
// jeito, sem revelar se foi o e-mail ou a senha.
@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './entrar.html',
})
export class Entrar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  protected enviar(): void {
    if (this.formulario.invalid || this.enviando()) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { email, senha } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.erro.set(null);
    this.auth.entrar(email, senha).subscribe({
      next: () => {
        // Admin cai direto na área dele; cliente, na vitrine.
        void this.router.navigateByUrl(this.auth.ehAdmin() ? '/admin' : '/');
      },
      error: (erro: unknown) => {
        this.erro.set(mensagemDeErro(erro));
        this.enviando.set(false);
      },
    });
  }
}
