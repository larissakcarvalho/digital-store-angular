import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../servicos/auth.service';
import { mensagemDeErro } from '../../servicos/erro-api';

// Tela de cadastro: POST /auth/cadastro, que cria CLIENTE e já devolve o
// token — ou seja, cadastrar e entrar são a mesma viagem. Admin nunca nasce
// daqui: ele é semeado na API por variável de ambiente, de propósito.
@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro.html',
})
export class Cadastro {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    nome: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    // Mínimo de 6, igual à regra da API — validar aqui evita a viagem perdida.
    senha: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected enviar(): void {
    if (this.formulario.invalid || this.enviando()) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { nome, email, senha } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.erro.set(null);
    this.auth.cadastrar(nome, email, senha).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (erro: unknown) => {
        this.erro.set(mensagemDeErro(erro));
        this.enviando.set(false);
      },
    });
  }
}
