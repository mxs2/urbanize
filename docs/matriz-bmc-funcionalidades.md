# Matriz BMC × funcionalidades

> Versão 1.0 (30/11/2026). Liga cada promessa do [Business Model Canvas](business-model-canvas.md) ao que existe no código da U2 e verifica quais [KPIs](KPIs.pdf) o sistema já consegue medir.

**Legenda:** ✅ entregue · 🟡 parcial · ❌ não existe ainda

## Propostas de valor × produto

| Promessa do BMC | Onde está no produto | Evidência | Status |
| --- | --- | --- | --- |
| Registrar problema com foto e GPS | `POST /demands`, `POST /upload/image` | E2E `fluxo-completo.spec.ts` | ✅ |
| Triagem automática (órgão sugerido) | Serviço de triagem e tabela `Organ` | README (Google Vision) | ✅ |
| Acompanhar por timeline, com busca e filtros | `GET /demands/:id` e `DemandHistory` | E2E `buscar-demandas.spec.ts` | ✅ |
| Aviso a cada mudança de status | Push pelo Expo e notificação local | Commits de 27/11; PR #63 | ✅ |
| Consulta offline | Cache local por usuário | README (Modo offline) | ✅ |
| Dados protegidos (LGPD) | Anonimização, SecureStore, links assinados | PRs #59 e #61 | ✅ |
| Fila centralizada com triagem revisável | Fila de triagem do gestor | README (Gestor público) | ✅ |
| Painel de métricas | `GET /metrics/summary` e cache Redis | README | ✅ |
| Histórico auditável | Observação gravada a cada mudança de status | `DemandHistory`; PR #53 | ✅ |
| Backup cifrado | Backup diário | PR #62 | ✅ |
| Só gestores autorizados operam | Cadastro público cria só cidadãos | PR #51 | 🟡 Falta convite de gestores |
| Suporte com SLA e relatórios | Painel mostra só o tempo médio | — | ❌ Falta prazo por categoria |
| App nas lojas | APK pelo EAS e atualização OTA | `mobile/eas.json` | 🟡 Ainda não publicado |
| Integração com sistemas da prefeitura | API documentada (OpenAPI) | `/api/docs` | ✅ |
| Vários municípios como clientes | Uma instância por município | `schema.prisma` | 🟡 Falta separação por município |

## KPIs da Entrega 3 × sistema

| KPI | Dados no banco | No painel? | Status |
| --- | --- | --- | --- |
| Demandas resolvidas | Status da demanda | Sim | ✅ |
| Tempo médio de atendimento | Snapshot de métricas | Sim | ✅ |
| Primeira análise em até 24h | Datas do histórico | Não | 🟡 |
| Acerto da triagem automática | Sugestão e órgão final | Não | 🟡 |
| Demandas com foto | Link da imagem | Não | 🟡 |
| Cidadãos ativos | Autor da demanda e log de auditoria | Não | 🟡 |
| Uso dos gestores | Autor no histórico e log de auditoria | Não | 🟡 |
| Atualização de status em até 7 dias | Datas do histórico | Não | 🟡 |
| Disponibilidade da API | Rota `/api/health` | Não | ❌ |
| Satisfação do cidadão | — | Não | ❌ |

**Resumo:** 2 dos 10 KPIs aparecem no painel, 6 têm dados mas não são calculados e 2 não têm dados.

## O que o negócio pede ao produto

1. **KPIs no painel:** calcular os 6 que já têm dados e criar a avaliação do atendimento pelo cidadão.
2. **Separação por município:** sem ela, cada contrato exige um servidor próprio.
3. **Prazo (SLA) por categoria e relatório exportável:** justifica o plano de suporte estendido.
4. **Convite de gestores:** para a prefeitura criar e remover gestores sozinha.
5. **Publicação nas lojas:** para a divulgação com as associações de moradores.
