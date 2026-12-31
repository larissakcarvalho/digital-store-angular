// Configuração do ambiente — o equivalente ao .env do front em React,
// só que tipado e compilado junto com o código.
//
// apiBaseUrl é a URL base da API da Digital Store. Em desenvolvimento ela é
// "/api": o proxy do Angular (proxy.conf.json) repassa pra API Java em
// http://localhost:8080, então o navegador enxerga tudo na mesma origem e
// não esbarra em CORS. Publicado em outra origem, a API Java/.NET libera
// pela allowlist de CORS dela (CORS_ORIGENS) — nunca para qualquer site.
//
// Pra apontar pra outra API — a .NET da etapa 3, por exemplo, ou uma API
// publicada — basta trocar este valor pela URL dela, sem tocar em nenhum
// serviço ou tela. É essa troca de uma linha que prova que o contrato é o
// mesmo nas duas APIs.
export const environment = {
  apiBaseUrl: '/api',
};
