# Urbanize — Gestão de fornecedores

Cumpre os requisitos RS32 a RS37 da Entrega 6 do [documento SEG](SEG%20-%20URBANIZE.md). Revisar a cada trimestre e sempre que entrar ou sair um fornecedor.

**Última revisão:** 11/12/2026

## Fornecedores

| Fornecedor | Uso | Dados enviados | Contrato / termos | Responsável | Plano de saída |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Google Cloud (Vision API) | Triagem automática da foto | Só a foto, sem EXIF, nome ou contato (RS34) | Termos do Cloud Vision e DPA do Google Cloud (CDPA). **Pendente:** aceitar o CDPA na conta do projeto e anexar o aceite | A definir | Seção "Plano de saída: Vision" abaixo |
| Expo (EAS, push) | Build do app e notificações push | Token do aparelho; sem dados de demanda no texto do push | Termos de serviço da Expo | A definir | Build local com `expo prebuild`; push direto por FCM/APNs |
| GitHub | Código, issues, CI e Dependabot | Nenhum dado real de cidadão | Termos de serviço do GitHub | A definir | Repositório espelhado em qualquer Git; os workflows são YAML portáteis |
| npm | Pacotes do backend e do mobile | Nenhum | Licenças de cada pacote | A definir | `package-lock.json` versionado; cache/espelho do registro se o npm sair do ar |
| Docker Hub | Imagens `node`, `redis` e `caddy` | Nenhum | Termos de serviço do Docker Hub | A definir | Imagens oficiais também em outros registros; tags fixas (RS36) |
| Let's Encrypt (via Caddy) | Certificado TLS | Domínio da API | Termos do ISRG | A definir | Qualquer outra CA no Caddy (ZeroSSL, certificado próprio) |

"A definir" nos responsáveis: preencher com uma pessoa e um substituto. Sem isso o RS32 fica parcial.

## Regra do que se envia (RS34)

Só o Google Vision recebe dado do cidadão. O fluxo está em `backend/src/routes/uploadRoutes.ts`:

1. O app envia a foto.
2. `stripImageMetadata` reescreve o arquivo sem EXIF (GPS, modelo do celular, data).
3. `visionService.triarImagem` envia ao Google só esse arquivo. Nome, e-mail, telefone e coordenadas ficam no banco e nunca entram na chamada.

Teste: `tests/acceptance/08_strip_image_metadata.test.ts`.

## Base legal e consentimento (RS33)

- O envio da foto ao Google é informado no checkbox de "Nova demanda" (`mobile/app/(app)/demandas/nova.tsx`), antes do envio.
- O Google atua como operador. O acordo de tratamento é o Cloud Data Processing Addendum, que se aceita no console do Google Cloud (IAM e administração, Privacidade e segurança). **Ação do responsável:** aceitar, salvar o PDF do aceite fora do repositório e anotar a data aqui.
- Os demais fornecedores não recebem dado pessoal de cidadão.

## Plano de saída: Vision (RS37)

**Gatilhos:** indisponibilidade por mais de 24 horas, mudança de contrato sem DPA, custo fora do orçamento ou decisão da prefeitura.

**O que acontece hoje, sem trabalho extra:** sem `GOOGLE_VISION_CREDENTIALS`, ou se a chamada falhar, `visionService` devolve a categoria que o app calculou no aparelho (TF.js), com score 0,75, ou `outros` com score 0,5. A demanda é registrada do mesmo jeito.

**Para sair de vez:**

1. Apagar `GOOGLE_VISION_CREDENTIALS` do `.env` e reiniciar a API. O envio de fotos ao Google para na hora.
2. Gestores passam a triar pela categoria do cidadão. O gestor pode corrigir a categoria na demanda.
3. Opcional: trocar o `visionService` por outro classificador (modelo local ou outro provedor), com a mesma assinatura `triarImagem`. Antes, repetir este documento para o novo fornecedor.
4. Revogar a chave de serviço no console do Google e apagar o projeto, se não houver outro uso.
5. Atualizar o texto do consentimento em `nova.tsx`.

## Dependências e imagens (RS35, RS36)

- **Dependabot:** `.github/dependabot.yml` abre PRs semanais para `backend`, `mobile`, imagens Docker e Actions.
- **npm audit:** workflow `auditoria-dependencias.yml` roda em PR, na main e toda segunda. Hoje falha só com severidade **crítica**; restam vulnerabilidades altas que exigem atualização de versão maior (Prisma no backend, `ws` no mobile). Quando zerarem, subir o gate para `high`.
- **Lockfiles:** `package-lock.json` versionados em `backend`, `mobile` e `e2e`.
- **Imagens fixas:** `redis:7.4.12-alpine`, `caddy:2.8.4-alpine`, `node:22.24.0-bookworm-slim`. O Dependabot propõe as atualizações; ninguém usa `latest` nem tag genérica.
