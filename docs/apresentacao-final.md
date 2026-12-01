# Apresentação final: checklist da entrega mobile

Este documento responde, item por item, aos requisitos da entrega final do app mobile. Cada
resposta aponta o arquivo e as linhas em que o requisito está implementado. Onde o projeto
não atende o requisito por completo, isso está dito na própria resposta.

Situação usada na tabela: **Atende**, **Parcial** (atende com ressalva) ou **Não atende**.

| # | Requisito | Situação |
| --- | --- | --- |
| 1 | React Native com Expo, build só para Android e iOS, sem web | Parcial |
| 2 | Arquitetura MVVM ou MVC | Atende |
| 3 | Integração com o backend | Atende |
| 4 | GPS com Expo Location | Atende |
| 5 | Câmera com Expo Camera | Parcial |
| 6 | CRUD das ocorrências | Atende |
| 7 | Listagem com FlatList ou SectionList | Atende |
| 8 | Navegação com Expo Router | Atende |
| 9 | Estado local com useState e useEffect | Atende |
| 10 | Estado global com useContext ou Zustand | Atende |
| 11 | Cadastro, login, logout e perfis pelo backend | Atende |
| 12 | Sessão com JWT e rotas privadas protegidas | Atende |
| 13 | CRUD com a API REST real, sem dados mockados | Atende |
| 14 | Notificações no fluxo da demanda | Atende |
| 15 | Integração com Segurança e Dados (métricas do gestor) | Atende |
| 16 | Filtros por categoria, região e status pela API | Atende |
| 17 | Projeto no EAS e primeiro build (APK/IPA) | Atende (APK) |
| 18 | Atualizações OTA com expo-updates | Atende |
| 19 | Modo offline e cache local | Atende |
| 20 | Estados de carregamento, validação e erros da API | Atende |
| 21 | Organização da arquitetura do código | Atende |
| 22 | UX/UI com NativeWind ou GlueStack | Atende |
| 23 | Fluxo completo de ponta a ponta | Atende |
| 24 | Build final executável em aparelho ou emulador | Parcial |
| 25 | README, documentação da API e vídeo | Atende |

## Requisitos gerais

### 1. React Native com Expo, build só para Android e iOS

**Parcial.** O app é React Native com Expo SDK 58
([`mobile/package.json`](../mobile/package.json)) e os perfis de build do EAS geram Android
e iOS ([`mobile/eas.json`](../mobile/eas.json)). Nenhuma versão web foi publicada: o Render
hospeda só a API.

Mesmo assim, o suporte a web continua habilitado no projeto:

- dependências `react-native-web` e `react-dom` e script `"web": "expo start --web"` em
  [`mobile/package.json`](../mobile/package.json#L49);
- bloco `web` no [`mobile/app.json`](../mobile/app.json);
- o container `mobile` do Docker serve a versão web na porta 8081
  ([`docker/Dockerfile.mobile`](../docker/Dockerfile.mobile#L27-L31));
- os testes E2E com Playwright e os GIFs do README rodam na versão web
  ([`e2e/tests/`](../e2e/tests/));
- há ramificações `Platform.OS === "web"`, por exemplo em
  [`secureStorage.ts`](../mobile/src/services/secureStorage.ts#L9-L13).

Para atender por completo, seria preciso remover essas dependências, o script e o bloco
`web`, e levar os testes E2E e as gravações para um emulador Android.

iOS: o perfil `preview` gera um build para o simulador (`"ios": { "simulator": true }`). O
IPA para aparelho físico exige conta Apple Developer, que a equipe não tem.

### 2. Arquitetura MVVM

**Atende.** O app segue MVVM:

| Camada | Onde | Papel |
| --- | --- | --- |
| View | [`mobile/app/`](../mobile/app/) e [`mobile/src/components/`](../mobile/src/components/) | Telas e componentes. Só exibem dados e repassam ações |
| ViewModel | [`mobile/src/store/`](../mobile/src/store/) (Zustand) e [`mobile/src/hooks/`](../mobile/src/hooks/) | Estado da tela, carregamento, erro e as ações que a View chama |
| Model | [`mobile/src/services/`](../mobile/src/services/) e [`mobile/src/types/`](../mobile/src/types/) | Acesso à API, cache, sessão e tipos de domínio |

Exemplo: a tela de listagem não chama a API. Ela usa o hook `useDemands`
([`useDemands.ts`](../mobile/src/hooks/useDemands.ts#L4-L7)), que pede ao `demandStore` para
buscar os dados, e o store chama `demandService`.

```ts
// mobile/src/hooks/useDemands.ts
export const useDemands = (auto = true) => {
  const store = useDemandStore();
  useEffect(() => {
    if (auto) store.fetchDemands(store.filters);
```

O backend segue a mesma separação em rotas, controllers, services e repositories
([`backend/src/`](../backend/src/)).

### 3. Integração com o backend

**Atende.** O app usa a API REST própria em Node.js, Express e Prisma
([`backend/`](../backend/)), publicada em `https://urbanize-backend.onrender.com/api`. O
cliente HTTP fica em [`mobile/src/services/api.ts`](../mobile/src/services/api.ts#L66-L69) e
o endereço vem de `EXPO_PUBLIC_API_URL`
([`mobile/src/config/env.ts`](../mobile/src/config/env.ts)).

## Recursos do aparelho e CRUD

### 4. GPS com Expo Location

**Atende.** [`LocationCapture.tsx`](../mobile/src/components/LocationCapture.tsx#L29-L55) pede
a permissão, lê a coordenada e converte em endereço, que preenche o formulário.

```ts
const permission = await Location.requestForegroundPermissionsAsync();
...
const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
...
const [place] = await Location.reverseGeocodeAsync(coordinates);
```

### 5. Câmera com Expo Camera

**Parcial.** O app usa a câmera do aparelho, mas pelo `expo-image-picker`
(`launchCameraAsync`), não pelo `expo-camera`
([`ImageUpload.tsx`](../mobile/src/components/ImageUpload.tsx#L40-L48)). O image picker abre
a câmera nativa do sistema e também permite escolher da galeria. O `expo-camera` mostraria a
câmera dentro da própria tela do app.

```ts
const permission = await ImagePicker.requestCameraPermissionsAsync();
...
const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
```

### 6. CRUD das ocorrências

**Atende.**

| Operação | App | API |
| --- | --- | --- |
| Criar | [`nova.tsx`](../mobile/app/%28app%29/demandas/nova.tsx#L80-L108) | [`POST /demands`](../backend/src/routes/demandRoutes.ts#L9) |
| Pesquisar (lista, busca e filtros) | [`demandas/index.tsx`](../mobile/app/%28app%29/demandas/index.tsx#L25-L32) e [`DemandFilters.tsx`](../mobile/src/components/DemandFilters.tsx#L26-L42) | [`GET /demands`](../backend/src/routes/demandRoutes.ts#L8) |
| Ler uma | [`demandas/[id].tsx`](../mobile/app/%28app%29/demandas/%5Bid%5D.tsx) | [`GET /demands/:id`](../backend/src/routes/demandRoutes.ts#L10) |
| Atualizar status e observação (gestor) | [`demandas/[id].tsx`](../mobile/app/%28app%29/demandas/%5Bid%5D.tsx#L26-L68) | [`PATCH /demands/:id/status`](../backend/src/routes/demandRoutes.ts#L13-L17) |
| Atualizar dados da demanda | [`demandStore.updateDemand`](../mobile/src/store/demandStore.ts#L141-L152) | [`PATCH /demands/:id`](../backend/src/routes/demandRoutes.ts#L11) |
| Remover | [`demandas/[id].tsx`](../mobile/app/%28app%29/demandas/%5Bid%5D.tsx#L76-L86), com confirmação | [`DELETE /demands/:id`](../backend/src/routes/demandRoutes.ts#L12) |

Regra de edição e exclusão ([`demandService.ts`](../backend/src/services/demandService.ts#L126-L184)):
o cidadão só altera ou exclui a própria demanda enquanto ela está `registrada` ou
`em_analise`; depois disso a API responde 409 `DEMAND_LOCKED`. O gestor não tem essa trava.
A tela de detalhe repete a regra para mostrar ou esconder o botão:

```ts
// Espelha a regra do backend: cidadão só exclui enquanto a demanda não foi tratada.
const canDelete = isGestor || ["registrada", "em_analise"].includes(selected.status);
```

Ressalva: a edição dos dados (título, descrição, categoria, endereço) existe na API e no
store, mas o app ainda não tem tela que a use.

### 7. Listagem com FlatList

**Atende.** A tela de demandas é uma `FlatList` com `keyExtractor`, pull-to-refresh e
componente de lista vazia
([`demandas/index.tsx`](../mobile/app/%28app%29/demandas/index.tsx#L25-L50)).

```tsx
<FlatList
  data={loading || error ? [] : demands}
  keyExtractor={(item) => item.id}
  refreshControl={<RefreshControl refreshing={loading && demands.length > 0} onRefresh={refresh} />}
  renderItem={({ item }) => <DemandCard demand={item} />}
  ListEmptyComponent={...}
```

## Navegação, estado e autenticação

### 8. Navegação com Expo Router

**Atende.** As rotas são os arquivos de [`mobile/app/`](../mobile/app/):

```
app/
  _layout.tsx           raiz
  index.tsx, login.tsx, cadastro.tsx      telas públicas
  (app)/_layout.tsx     grupo autenticado, com a barra de abas por perfil
  (app)/dashboard.tsx, gestor.tsx, perfil.tsx, avisos.tsx
  (app)/demandas/index.tsx, nova.tsx, [id].tsx
```

A navegação usa `router.push` e `router.replace`, por exemplo após criar uma demanda
([`nova.tsx`](../mobile/app/%28app%29/demandas/nova.tsx#L107-L108)).

### 9. Estado local com useState e useEffect

**Atende.** O formulário de nova demanda guarda cada campo em `useState`
([`nova.tsx`](../mobile/app/%28app%29/demandas/nova.tsx#L32-L44)). O `useEffect` carrega os
dados ao abrir a tela ([`useDemands.ts`](../mobile/src/hooks/useDemands.ts#L6-L7)) e faz o
redirecionamento quando a sessão termina
([`(app)/_layout.tsx`](../mobile/app/%28app%29/_layout.tsx#L87-L90)).

### 10. Estado global com Zustand

**Atende.** Quatro stores em [`mobile/src/store/`](../mobile/src/store/):

- [`authStore.ts`](../mobile/src/store/authStore.ts): usuário, tokens, login, cadastro,
  logout. Persistido no SecureStore com o middleware `persist`.
- [`demandStore.ts`](../mobile/src/store/demandStore.ts): lista, demanda selecionada, filtros,
  carregamento, erro e modo offline.
- [`metricsStore.ts`](../mobile/src/store/metricsStore.ts): métricas do painel.
- [`noticeStore.ts`](../mobile/src/store/noticeStore.ts): avisos exibidos dentro do app.

### 11. Cadastro, login, logout e perfis

**Atende.**

- App: [`authStore.ts`](../mobile/src/store/authStore.ts) chama
  `authService.register`, `login` e `logout`. As telas são
  [`cadastro.tsx`](../mobile/app/cadastro.tsx) e [`login.tsx`](../mobile/app/login.tsx).
- API: [`authRoutes.ts`](../backend/src/routes/authRoutes.ts#L8-L16) (`/auth/register`,
  `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/me`).
- Perfis: o cadastro público só cria cidadãos. Um gestor promove outro por
  `POST /auth/gestores`. A barra de abas muda por perfil
  ([`(app)/_layout.tsx`](../mobile/app/%28app%29/_layout.tsx#L16-L28)) e o
  `useRoleGuard` impede que um perfil abra a tela do outro
  ([`useRoleGuard.ts`](../mobile/src/hooks/useRoleGuard.ts#L12-L28)).

### 12. Sessão com JWT e rotas privadas

**Atende.**

- Todo pedido leva o JWT no cabeçalho `Authorization`
  ([`api.ts`](../mobile/src/services/api.ts#L71-L77)):

  ```ts
  http.interceptors.request.use(async (config) => {
    const token = await getAuthToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  ```

- O token de acesso vale 15 minutos. Quando a API responde 401, o app renova a sessão com o
  refresh token e repete o pedido ([`api.ts`](../mobile/src/services/api.ts#L103-L117)).
- A sessão fica no SecureStore (Keychain ou Keystore) e sobrevive ao fechamento do app
  ([`authStore.ts`](../mobile/src/store/authStore.ts),
  [`secureStorage.ts`](../mobile/src/services/secureStorage.ts)).
- Rotas privadas: o layout do grupo `(app)` manda para o login quem não tem sessão
  ([`(app)/_layout.tsx`](../mobile/app/%28app%29/_layout.tsx#L87-L92)). No backend,
  `requireAuth` valida o JWT e `requireRole` confere o perfil
  ([`authMiddleware.ts`](../backend/src/middlewares/authMiddleware.ts#L16-L51)).

### 13. CRUD com a API REST real

**Atende.** Não há dados mockados no app. Todas as operações passam por
[`api.ts`](../mobile/src/services/api.ts#L145-L161) e chegam ao banco pelo Prisma
([`demandRepository.ts`](../backend/src/repositories/demandRepository.ts)). O schema e as
migrations ficam em [`backend/prisma/`](../backend/prisma/). As únicas cópias locais são o
cache offline (item 19).

## Notificações, segurança, dados e filtros

### 14. Notificações no fluxo registrar, acompanhar e notificar

**Atende.**

1. Depois do login, o app registra o token Expo Push do aparelho
   ([`notifications.ts`](../mobile/src/services/notifications.ts#L71),
   [`useNotifications.ts`](../mobile/src/hooks/useNotifications.ts#L19-L23)).
2. Quando o gestor muda o status, o backend envia o push ao autor da demanda
   ([`demandService.ts`](../backend/src/services/demandService.ts#L186-L207),
   [`notificationService.ts`](../backend/src/services/notificationService.ts#L59-L78)):

   ```ts
   await invalidateMetrics(current.organId);
   void notificationService.notifyStatusChange(updated);
   ```

3. Tocar na notificação abre a demanda
   ([`notifications.ts`](../mobile/src/services/notifications.ts#L115)). A mesma mudança
   grava um aviso no banco, listado na aba "Avisos" com contador de não lidos
   ([`avisos.tsx`](../mobile/app/%28app%29/avisos.tsx),
   [`(app)/_layout.tsx`](../mobile/app/%28app%29/_layout.tsx#L78-L83),
   `GET /notifications` em [`notificationRoutes.ts`](../backend/src/routes/notificationRoutes.ts)).
4. Onde o push remoto não chega (Expo Go e emulador), o app sincroniza a cada 30 segundos,
   compara com o cache e dispara uma notificação local
   ([`useNotifications.ts`](../mobile/src/hooks/useNotifications.ts#L25-L30),
   [`notifications.ts`](../mobile/src/services/notifications.ts#L98)).

### 15. Integração com Segurança e Dados

**Atende.**

- Segurança: JWT com refresh token, papéis verificados no backend
  ([`authMiddleware.ts`](../backend/src/middlewares/authMiddleware.ts)), limites de tentativas
  no login e no cadastro ([`authRoutes.ts`](../backend/src/routes/authRoutes.ts#L8-L9)),
  sessão no cofre do aparelho e cache apagado no logout
  ([`authStore.ts`](../mobile/src/store/authStore.ts)). Os requisitos de SEG estão em
  [`docs/requisitos-seguranca.md`](requisitos-seguranca.md).
- Dados: o painel do gestor mostra total de demandas, contagem por status, distribuição por
  categoria e tempo médio de atendimento
  ([`gestor.tsx`](../mobile/app/%28app%29/gestor.tsx#L69-L107)), vindos de
  `GET /metrics/summary` ([`metricsService.ts`](../backend/src/services/metricsService.ts#L12-L35)),
  com cache no Redis quando ele está configurado.

### 16. Filtros por categoria, região e status

**Atende.** [`DemandFilters.tsx`](../mobile/src/components/DemandFilters.tsx#L26-L42) oferece
busca por texto, status, categoria, bairro (a região) e prioridade. Os filtros vão como query
string para `GET /demands` ([`api.ts`](../mobile/src/services/api.ts#L146-L147)) e são
aplicados no banco
([`demandRepository.ts`](../backend/src/repositories/demandRepository.ts#L21-L32)):

```ts
...(filters.status ? { status: filters.status } : {}),
...(filters.categoria ? { categoria: filters.categoria } : {}),
...(filters.prioridade ? { prioridade: filters.prioridade } : {}),
...(filters.bairro ? { bairro: { equals: filters.bairro } } : {}),
```

### 17. Projeto no EAS e primeiro build

**Atende para Android.** O projeto está ligado ao EAS (`extra.eas.projectId` em
[`mobile/app.json`](../mobile/app.json)) e os perfis `preview` e `production` geram APK
([`mobile/eas.json`](../mobile/eas.json)). O APK foi gerado em 01/12/2026
([build no EAS](https://expo.dev/accounts/xvrmte/projects/urbanize/builds/1ec3d7c3-57b9-4fb7-8bb5-af1bdade6c05))
e está anexado à [Release v1.0.0](https://github.com/mxs2/urbanize/releases/tag/v1.0.0).
Não há IPA (ver item 1).

## Offline, OTA, qualidade e entrega

### 18. Atualizações OTA

**Atende.** `expo-updates` com `runtimeVersion` por versão do app e canais `preview` e
`production` ([`mobile/app.json`](../mobile/app.json), [`mobile/eas.json`](../mobile/eas.json)).
O hook [`useOtaUpdate.ts`](../mobile/src/hooks/useOtaUpdate.ts#L15-L27) baixa a atualização
ao abrir e oferece reiniciar:

```ts
if (__DEV__ || !Updates.isEnabled) return;
Updates.checkForUpdateAsync().catch(() => undefined);
...
apply: () => Updates.reloadAsync(),
```

A publicação usa `npm run update:preview` ou `update:production` em `mobile/`.

### 19. Modo offline e cache local

**Atende.**

- Sessão: persistida no SecureStore
  ([`secureStorage.ts`](../mobile/src/services/secureStorage.ts)).
- Demandas: cada lista e detalhe consultados ficam no AsyncStorage, separados por usuário
  ([`demandCache.ts`](../mobile/src/services/demandCache.ts)). Sem conexão, o store usa o
  cache, aplica os mesmos filtros e mostra o aviso "Sem conexão"
  ([`demandStore.ts`](../mobile/src/store/demandStore.ts#L64-L84)):

  ```ts
  const cached = isOfflineError(error) && userId ? await demandCache.list(userId, filters) : null;
  if (cached) {
    set({ demands: cached.demands, offlineSince: cached.savedAt, loading: false });
  ```

### 20. Carregamento, validação e erros

**Atende.**

- Carregamento: `loading` e `saving` nos stores, exibidos por
  [`LoadingState.tsx`](../mobile/src/components/LoadingState.tsx) e pelo estado do botão.
- Validação: regras em [`validation.ts`](../mobile/src/utils/validation.ts#L20-L37) (login,
  cadastro e demanda), com mensagem por campo
  ([`nova.tsx`](../mobile/app/%28app%29/demandas/nova.tsx#L81-L84)). O backend valida de novo
  com zod.
- Erros da API: [`api.ts`](../mobile/src/services/api.ts#L48-L134) separa falta de conexão,
  tempo esgotado e erro HTTP, e repassa a mensagem do backend.
  [`ErrorState.tsx`](../mobile/src/components/ErrorState.tsx) mostra o erro com opção de
  tentar de novo.

### 21. Organização da arquitetura

**Atende.** Rotas em `app/`, componentes em `src/components/`, serviços em `src/services/`,
stores em `src/store/`, hooks em `src/hooks/`, tipos em `src/types/` e formatação em
`src/utils/` (por exemplo [`statusLabel.ts`](../mobile/src/utils/statusLabel.ts), usado em
todas as telas). Os tipos de domínio ficam em um único lugar
([`types/demand.ts`](../mobile/src/types/demand.ts)), e as cores ficam em
[`theme/tokens.js`](../mobile/src/theme/tokens.js), lidas pelo app e pelo Tailwind.

### 22. UX/UI com NativeWind

**Atende.** O app usa NativeWind
([`tailwind.config.js`](../mobile/tailwind.config.js#L5-L6)) em todas as telas, com
componentes próprios ([`Button`](../mobile/src/components/Button.tsx),
[`Card`](../mobile/src/components/Card.tsx), [`Badge`](../mobile/src/components/Badge.tsx),
[`TextField`](../mobile/src/components/TextField.tsx)) e ícones do `@expo/vector-icons`.
Commit da mudança: `0ef29b7` (feat(mobile): Restyle the app with NativeWind).

### 23. Fluxo completo de ponta a ponta

**Atende.** O teste [`fluxo-completo.spec.ts`](../e2e/tests/fluxo-completo.spec.ts#L58)
percorre cadastro, demanda com foto e GPS, filtros, mudança de status pelo gestor e
notificação ao cidadão. Ressalva: ele roda na versão web do app (ver item 1). No aparelho, o
mesmo roteiro está na seção "Testar o app no Android" do [README](../README.md).

### 24. Build final executável

**Parcial.** O APK do perfil `preview` aponta para a API publicada e está na
[Release v1.0.0](https://github.com/mxs2/urbanize/releases/download/v1.0.0/urbanize.apk). Ele
foi publicado sem teste em aparelho ou emulador; falta essa verificação. Não há IPA.

### 25. Documentação e vídeo

**Atende.**

- [`README.md`](../README.md): como rodar com e sem Docker, variáveis de ambiente, banco
  (migrations e seed), build, OTA, testes e contas de teste.
- API: especificação OpenAPI em [`backend/openapi.yaml`](../backend/openapi.yaml), servida
  pelo Swagger UI em `/api/docs`
  ([`docsRoutes.ts`](../backend/src/routes/docsRoutes.ts#L13-L14)).
- Vídeo: [`docs/media/demo-fluxo-completo.mp4`](media/demo-fluxo-completo.mp4) (31 s) e GIFs
  de cada etapa no README. Foram gravados na versão web; um screencast no aparelho com o APK
  deixaria a entrega coerente com o item 1.
