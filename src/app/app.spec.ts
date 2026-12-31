import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

// Teste da casca: cabeçalho com a marca e navegação de quem não está logada
// (Entrar / Criar conta, sem link Admin).
describe('App', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('mostra a marca e a navegação pública', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('DigitalStore');
    expect(texto).toContain('Vitrine');
    expect(texto).toContain('Entrar');
    expect(texto).not.toContain('Admin');
  });
});
