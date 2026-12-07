# Avaliação Final - Grupo G2

O projeto é o **Urbanize**, um app em Expo (React Native, TypeScript, expo-router, Zustand e NativeWind) para registro e acompanhamento de problemas urbanos. O cidadão fotografa o problema, marca o local pelo GPS e acompanha o status; o gestor público faz a triagem, muda o status e o cidadão recebe notificação. O backend está em `grupos/g2/backend` (Express, Prisma sobre SQLite, JWT com refresh token, push via Expo) e o app em `grupos/g2/mobile`.

A base de código é consistente com os requisitos de backend, sessão, cache, validação e notificações. As principais falhas estão na evidência de entrega: o APK enviado em `pi/APKs` não corresponde ao código deste grupo, e o `app.json` não traz a ligação com o projeto EAS (`projectId` e `updates.url`), o que impede comprovar build e OTA a partir do repositório.

## Membros

- DIEGO DAVID ALVES XAVIER
- HYNGRID SOUZA
- MATEUS XAVIER SANTOS
- JAMILLA SOARES LOBO
- PAMELA TEIXEIRA RODRIGUES
- JANDERSON JOSÉ FERREIRA DA SILVA
- ENZO ANTUNA FERREIRA

## Tabela de Avaliação (Total: 4,0 pontos)

| Item | Acompanhamento | Máx | Nota | Evidência / Observações |
| --- | --- | --- | --- | --- |
| 1. Estado global com useContext ou Zustand (authStore e demandStore) | 06/11 | 0,25 | 0,25 | Zustand em `mobile/src/store/authStore.ts`, `demandStore.ts`, `metricsStore.ts` e `noticeStore.ts`. O `demandStore` reinicia quando o usuário muda (`useAuthStore.subscribe`). |
| 2. Cadastro, login/logout e perfis Cidadão e Gestor | 06/11 | 0,25 | 0,25 | `backend/src/controllers/authController.ts`: `register` aceita só `role: "cidadao"`; `promoteGestor` e `demoteGestor` exigem gestor. Telas `mobile/app/login.tsx` e `mobile/app/cadastro.tsx`. Logout em `authStore.ts` (revoga push, sessão e cache). |
| 3. Persistência de sessão, sessionToken/JWT e rotas privadas | 06/11 | 0,25 | 0,25 | JWT Bearer em `mobile/src/services/api.ts` (interceptor de request e de renovação com refresh único). `backend/src/services/sessionService.ts` faz rotação do refresh token com detecção de reuso. `backend/src/middlewares/authMiddleware.ts` confere a sessão (`sid`) no banco a cada request. Sessão no SecureStore (`mobile/src/services/secureStorage.ts`, `WHEN_UNLOCKED_THIS_DEVICE_ONLY`). Rotas privadas por `mobile/app/(app)/_layout.tsx` e `mobile/src/hooks/useRoleGuard.ts`. |
| 4. CRUD de demandas integrado à API REST e ao banco | 06/11 | 0,25 | 0,25 | `backend/src/routes/demandRoutes.ts`, `demandController.ts`, `demandService.ts` e `demandRepository.ts` (Prisma). Banco: SQLite (`backend/prisma/schema.prisma`, `provider = "sqlite"`). O app chama `mobile/src/services/api.ts` (sem mock; o `mockDelay` não usado foi removido no commit `439d184`). Ressalva: SQLite em produção no Render não tem garantia de persistência (ver Pontos de Melhoria). |
| 5. Notificações com Expo Notifications no fluxo da demanda | 13/11 | 0,25 | 0,25 | Backend: `backend/src/services/notificationService.ts` (token Expo, push para o autor, remoção de tokens `DeviceNotRegistered`) acionado em `demandService.updateStatus`, e registro de notificação in-app na mesma transação (`demandRepository.updateStatus`). App: `mobile/src/services/notifications.ts`, `mobile/src/hooks/useNotifications.ts`, tela `mobile/app/(app)/avisos.tsx`. Ressalva: o push remoto depende de `projectId`, que não está no repositório (ver item 8). |
| 6. Integração com Segurança (acesso) e Dados (métricas no painel do gestor) | 13/11 | 0,25 | 0,25 | Segurança: `requireRole` em `authMiddleware.ts`, escopo por órgão em `backend/src/utils/demandScope.ts` (falha fechada), `rateLimitMiddleware.ts`, `httpsMiddleware.ts`, fotos só por link assinado (`uploadAccessMiddleware.ts`, `utils/signedUpload.ts`), rotinas de LGPD (`privacyService.ts`, `retentionService.ts`, `backupService.ts`). Dados: `backend/src/services/metricsService.ts` (total, por status, por categoria, tempo médio) exibido em `mobile/app/(app)/gestor.tsx` com `MetricsCard` e `CategoryBreakdown`. Ressalva: "tempo médio" usa `updatedAt - createdAt` de demandas resolvidas (aproximação). |
| 7. Filtros por categoria/tipo, região e status integrados à API | 13/11 | 0,25 | 0,25 | `mobile/src/components/DemandFilters.tsx` (status, categoria, bairro como região, prioridade e busca) → `demandStore.fetchDemands` → `api.getDemands` (params). Backend: `demandController.ts` (`demandFiltersSchema`) e `demandRepository.list` (`where`). |
| 8. Configuração do EAS e primeiro build empacotado (APK/IPA) | 13/11 | 0,25 | 0,125 | Configuração presente: `mobile/eas.json` (perfis preview/production com `buildType: apk`, canais) e scripts `build:apk` e `update:*` em `mobile/package.json`. Falta no repositório o vínculo com o projeto EAS: `mobile/app.json` não tem `extra.eas.projectId` nem `updates.url` (o README manda rodar `eas init` localmente). Não há evidência de build próprio (ver item 15). |
| 9. Atualizações OTA com expo-updates | 20/11 | 0,25 | 0,125 | `mobile/src/hooks/useOtaUpdate.ts` (checagem, download e reinício), `mobile/src/components/UpdateBanner.tsx`, `runtimeVersion: appVersion` e canais em `mobile/app.json` e `eas.json`. Ressalva: sem `updates.url` no repositório, a OTA não está ligada a um projeto EAS. Não é possível confirmar que uma atualização chega ao aparelho. |
| 10. Modo offline básico / cache local (sessão e demandas) | 20/11 | 0,25 | 0,25 | `mobile/src/services/demandCache.ts`: cache por usuário no AsyncStorage (máx. 300 itens), com `applyFilters` espelhando os filtros do backend. `demandStore.fetchDemands` e `fetchDemandById` usam o cache quando `isOfflineError`. `OfflineBanner` avisa. Sessão no SecureStore. `authStore.logout` apaga o cache. |
| 11. Loading, validação de formulários e tratamento de erros de comunicação | 20/11 | 0,25 | 0,25 | `mobile/src/utils/validation.ts` (regras espelhando o zod do backend, usadas em `login.tsx`, `cadastro.tsx` e `demandas/nova.tsx`). `mobile/src/services/api.ts`: `ApiError` com tipos `offline`, `timeout` e `http`, timeout de 15 s. `LoadingState`, `ErrorState` e `OfflineBanner` usados em `gestor.tsx` e `demandas/index.tsx`. |
| 12. Organização arquitetural (rotas, componentes, serviços, stores, tipagens) | 20/11 | 0,25 | 0,25 | Separação clara em `mobile/app` (rotas), `src/components`, `src/services`, `src/store`, `src/hooks`, `src/types`, `src/theme`, `src/utils`; backend em `routes`, `controllers`, `services`, `repositories`, `middlewares`, `utils`. Pequenas duplicações e comentários antigos (ver Pontos de Melhoria). |
| 13. Refinamento de UX/UI com GlueStack UI e/ou NativeWind | 27/11 | 0,25 | 0,25 | NativeWind 4 com `mobile/tailwind.config.js`, `mobile/global.css`, `nativewind-env.d.ts`, tokens em `mobile/src/theme/tokens.js`, e componentes com `className` (ex.: `mobile/src/components/Button.tsx`, `DemandCard.tsx`). Commit `0ef29b7` "Restyle the app with NativeWind". |
| 14. Fluxo end-to-end (cadastro/login → demanda com foto e GPS → filtros → status pelo gestor → notificação) | 27/11 | 0,25 | 0,125 | O código cobre cada etapa: `mobile/app/(app)/demandas/nova.tsx` com `LocationCapture` (GPS) e `ImageUpload` (câmera/galeria e triagem), filtros, `mobile/app/(app)/demandas/[id].tsx` (transição de status pelo gestor) e notificação (item 5). O E2E `e2e/tests/fluxo-completo.spec.ts` cobre o caminho, mas roda na versão web (Playwright), que não é alvo do projeto (AGENTS.md). Não há prova do fluxo em Android ou iOS. |
| 15. Build final empacotado (APK/IPA) gerado e executável | 27/11 | 0,25 | 0,125 | Pontuado só pela configuração e documentação. O arquivo `pi/APKs/G2_resolve-v1.0.0-preview.apk` não é build deste código: o manifesto embutido (`assets/app.config`) declara nome "RESOLVE", slug `resolve`, pacote `br.com.resolve.app`, SDK 57 e um projeto EAS diferente; o bundle JS contém hosts de API que não aparecem em `grupos/g2`, e não há a URL `onrender` de `eas.json`. O nome do arquivo também não segue o padrão `G2-*.apk`. Ver "Itens não verificados". |
| 16. Repositório documentado (README, variáveis de ambiente, banco, endpoints, vídeo) | 27/11 | 0,25 | 0,25 | `grupos/g2/README.md` cobre execução (Docker e sem Docker), variáveis de backend e app, banco (comandos Prisma) e rotas. Documentação da API: `backend/openapi.yaml` servido em `/api/docs` (`backend/src/routes/docsRoutes.ts`). Vídeo: `docs/media/demo-fluxo-completo.mp4` (existe, cerca de 600 KB; conteúdo não reproduzido). |
| **TOTAL** | | **4,00** | **3,50** | |

Critério de pontuação aplicado: 0,25 quando a evidência está no código e é coerente; 0,125 quando há implementação parcial ou a evidência depende de passo que não está no repositório.

## Pontos Positivos

- **Sessão e segurança bem tratadas**: `backend/src/services/sessionService.ts` faz rotação de refresh token de uso único e revoga a família inteira se um token já usado for reapresentado. `backend/src/middlewares/authMiddleware.ts` confere a sessão no banco a cada request, então o logout e a revogação valem antes do `exp` do JWT.
- **Armazenamento seguro e cache por usuário**: `mobile/src/services/secureStorage.ts` usa SecureStore (Keychain/Keystore) e migra o valor legado do AsyncStorage. `mobile/src/services/demandCache.ts` separa o cache por usuário e é apagado no logout (`authStore.ts`).
- **Escopo de acesso no servidor**: `backend/src/utils/demandScope.ts` aplica o escopo por cidadão ou por órgão antes de qualquer filtro do cliente, e `demandService.getById` usa `canAccessDemand`. Gestor sem órgão não recebe dados.
- **Validação em duas camadas**: `mobile/src/utils/validation.ts` espelha os schemas zod de `backend/src/controllers/authController.ts` e `demandController.ts`, e o backend continua validando tudo.
- **Documentação e testes amplos**: README com variáveis e banco, OpenAPI servido em `/api/docs`, suíte em `tests/` (acceptance, unit, BDD) e E2E em `e2e/tests/fluxo-completo.spec.ts`.

## Pontos de Melhoria / Pendências

- **APK de entrega não corresponde ao projeto**: `pi/APKs/G2_resolve-v1.0.0-preview.apk` declara pacote `br.com.resolve.app`, nome "RESOLVE" e SDK 57; o `grupos/g2/mobile/app.json` declara `br.com.urbanize.app`, "Urbanize" e SDK 58. Refazer o build a partir de `grupos/g2/mobile` com `npm run build:apk` e substituir o arquivo, com nome `G2-*.apk`.
- **Repositório sem vínculo com o EAS**: `mobile/app.json` não tem `extra.eas.projectId` nem `updates.url`. Sem isso, `notifications.ts` não consegue obter o token de push e `useOtaUpdate.ts` não tem para onde buscar atualizações. Commitar a configuração gerada por `eas init` e `eas update:configure`.
- **Web fora do escopo**: o projeto mantém `react-native-web` (`mobile/package.json`), `"web"` em `mobile/app.json`, o perfil web em `docker/` (Metro na porta 8081, "App no navegador" no README) e o E2E roda na web. AGENTS.md exige somente Android e iOS. Remover o alvo web ou justificar a exceção.
- **Transição de status sem regra**: `backend/src/controllers/demandController.ts` (`updateStatusSchema`) aceita qualquer `DemandStatus`, e `demandService.updateStatus` não valida a transição. Um gestor pode voltar uma demanda "resolvida" para "registrada". Definir uma máquina de estados simples no serviço.
- **Persistência em produção**: o SQLite do backend roda no Render (plano gratuito, disco efêmero, segundo o README). Não há evidência de volume persistente. Documentar a estratégia ou migrar para um banco gerenciado.
- **Métrica de tempo médio**: `backend/src/services/metricsService.ts` calcula `updatedAt - createdAt`, que muda com qualquer edição. Registrar a data da resolução (ex.: no `DemandHistory` com status `resolvida`).
- **Duplicações e comentários antigos**: `statusLabel` está no backend (`notificationService.ts`) e no app (`mobile/src/utils/statusLabel.ts`); o tipo `Notificacao` está em `mobile/src/services/api.ts` e deveria estar em `src/types/`; `backend/src/services/visionService.ts` cita "TF.js no browser", que não existe no projeto; `mobile/src/hooks/useRoleGuard.ts` cita o "web app" anterior.
- **Higiene do repositório**: `grupos/g2` tem `mobile/package-lock.json` modificado, `package-lock.json` na raiz não rastreado e `.DS_Store` versionado.
- **Protocolo sem garantia de unicidade**: `demandService.create` gera `URB-xxxxx` aleatório e confere colisão com uma busca por substring (`demandRepository.list({ busca })`), o que não é um índice único.

## Itens não verificados

- **OTA**: se uma atualização chega a um aparelho instalado; depende do `updates.url` gerado pelo EAS, que não está no repositório.
- **Backend em produção**: disponibilidade de `https://urbanize-backend.onrender.com/api/health` e comportamento do SQLite no Render.
- **Testes**: não foram executados (`npm test` em `mobile/` e `backend/`, suíte `tests/`, E2E em `e2e/`). Só a existência e o conteúdo dos arquivos foram verificados.
- **Vídeo e GIFs**: o conteúdo de `docs/media/demo-fluxo-completo.mp4` e dos GIFs não foi reproduzido; só a existência do arquivo foi confirmada.
