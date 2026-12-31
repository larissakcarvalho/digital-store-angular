import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

// Monta um JWT de mentira (assinatura não importa pro front: quem confere
// é a API). O que se testa aqui é a leitura das claims e o ciclo
// entrar -> sessão -> sair.
function tokenFalso(claims: Record<string, unknown>): string {
  const codificar = (valor: unknown) =>
    btoa(JSON.stringify(valor)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${codificar({ alg: 'HS256' })}.${codificar(claims)}.assinatura`;
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('começa sem sessão', () => {
    expect(service.sessao()).toBeNull();
    expect(service.ehAdmin()).toBe(false);
  });

  it('login de admin guarda token e reconhece o papel', () => {
    const token = tokenFalso({
      sub: 'larissa@exemplo.com',
      nome: 'Larissa Carvalho',
      papel: 'ADMIN',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    service.entrar('larissa@exemplo.com', 'segredo').subscribe();
    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ token });

    expect(service.sessao()?.nome).toBe('Larissa Carvalho');
    expect(service.ehAdmin()).toBe(true);
    expect(service.token()).toBe(token);
  });

  it('sair apaga token e sessão', () => {
    const token = tokenFalso({
      sub: 'cliente@exemplo.com',
      nome: 'Cliente',
      papel: 'CLIENTE',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    service.cadastrar('Cliente', 'cliente@exemplo.com', 'segredo').subscribe();
    httpMock.expectOne('/api/auth/cadastro').flush({ token });
    expect(service.sessao()).not.toBeNull();

    service.sair();
    expect(service.sessao()).toBeNull();
    expect(service.token()).toBeNull();
  });

  it('token vencido não vira sessão fantasma', () => {
    sessionStorage.setItem(
      'digital-store-token',
      tokenFalso({
        sub: 'cliente@exemplo.com',
        nome: 'Cliente',
        papel: 'CLIENTE',
        exp: Math.floor(Date.now() / 1000) - 60,
      }),
    );
    // Serviço novo lê o token salvo na construção.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    expect(TestBed.inject(AuthService).sessao()).toBeNull();
  });

  it('token sem exp não vira sessão', () => {
    sessionStorage.setItem(
      'digital-store-token',
      tokenFalso({ sub: 'cliente@exemplo.com', nome: 'Cliente', papel: 'CLIENTE' }),
    );
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const servico = TestBed.inject(AuthService);
    expect(servico.sessao()).toBeNull();
    expect(servico.token()).toBeNull();
  });

  it('token fica no sessionStorage, não no localStorage', () => {
    const token = tokenFalso({
      sub: 'cliente@exemplo.com',
      nome: 'Cliente',
      papel: 'CLIENTE',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    service.entrar('cliente@exemplo.com', 'segredo123').subscribe();
    httpMock.expectOne('/api/auth/login').flush({ token });
    expect(sessionStorage.getItem('digital-store-token')).toBe(token);
    expect(localStorage.getItem('digital-store-token')).toBeNull();
  });
});
