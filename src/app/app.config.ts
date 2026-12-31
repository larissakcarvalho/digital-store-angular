import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { interceptorToken } from './servicos/interceptor-token';

// Configuração da aplicação: o lugar onde os "provedores" são registrados.
//
// - provideRouter com withComponentInputBinding: parâmetro de rota vira
//   input() do componente (o id do detalhe, por exemplo).
// - provideHttpClient com o interceptor do token: toda chamada à API leva
//   o Authorization quando há login, sem cada serviço lembrar disso.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([interceptorToken])),
  ],
};
