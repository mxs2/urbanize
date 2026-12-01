# Relatório de uso de IA

Este relatório descreve onde a equipe usou ferramentas de IA generativa no Urbanize, o que
foi aproveitado, o que foi corrigido e quais cuidados foram tomados. O uso que está
registrado no repositório aparece com o link para a evidência. As seções marcadas com
"A completar" dependem de informação que só a equipe tem.

## 1. Ferramentas usadas

| Ferramenta | Quem usou | Para quê |
| --- | --- | --- |
| A completar | A completar | A completar |

## 2. Geração de casos de teste

É o uso mais bem documentado do projeto. O registro completo está na seção 4 do
[plano de testes](tests/plano-de-testes-e-backlog.md), e os prompts e as saídas, sem
correção, estão em [docs/tests/ia/](tests/ia/).

### Rodada 1: prompt curto

O prompt descrevia o app em quatro frases e pedia "casos de teste completos". A IA leu o
código e devolveu 115 casos em 10 módulos
([saída](tests/ia/saida-rodada-1.md), commit `adeb036`).

O que a equipe observou:

- Os resultados esperados vieram do próprio código, então um teste derivado deles passaria
  mesmo com o código errado (oráculo copiado do sistema testado).
- Os casos não tinham HU, critério de aceite nem pós-condição.
- O campo "tipo" indicava a ferramenta (API, UI, manual), não o nível de teste.
- Nenhuma técnica de modelagem foi citada.

### Rodada 2: prompt com os quatro insumos

O [prompt revisado](tests/ia/prompt-rodada-2.md) trazia as histórias de usuário e os
critérios de aceite na íntegra, o formato exato dos casos, o escopo e os níveis de teste, e
proibia inventar regras: onde faltasse informação, a IA deveria marcar suposição
([saída](tests/ia/saida-rodada-2.md), commit `1e27ff5`).

Resultado: 31 lacunas listadas antes dos casos, 28 regras com a técnica de cada uma
(valor limite, partição de equivalência, tabela de decisão, transição de estados) e 94 casos
com rastreabilidade até o trecho do requisito. 19 casos ficaram marcados como suposição. O
número de casos caiu pouco; o ganho foi de rastreabilidade.

A saída da rodada 2 virou a base de [casos-de-teste.md](tests/casos-de-teste.md) e do
backlog de automação, depois de revisada pela equipe.

## 3. Defeitos apontados pela IA

Na rodada 1, a IA apontou prováveis defeitos ao ler o código. Cada um foi conferido pela
equipe antes de qualquer correção.

| Defeito apontado | Situação |
| --- | --- |
| Qualquer pessoa podia se cadastrar como gestor por `POST /auth/register` | Confirmado e corrigido: o cadastro público só cria cidadãos (commit `5a51df8`; o teste TC04 passou a exigir a recusa em `d762750`) |
| Falha do Google Vision devolvia erro 500 em vez de usar a categoria alternativa | A completar |
| A demanda grava confiança fixa (82%, ou 55% para "outros") em vez da nota da análise | Confirmado e mantido: a regra continua em `backend/src/services/demandService.ts`. A completar: justificativa |
| O upload confiava no tipo de arquivo declarado pelo aparelho | A completar |
| Qualquer mudança de status era aceita, inclusive voltar de "resolvida" | Registrado como lacuna de regra de negócio (L05 na rodada 2). A completar: decisão tomada |

## 4. Uso em código e documentação

A completar. Sugestão de itens para cada uso:

- Parte do projeto (backend, app, testes E2E, documentação, pipeline).
- O que foi pedido à IA e o que foi aproveitado.
- Como o resultado foi verificado (revisão no pull request, testes automatizados, execução
  manual).

## 5. Cuidados adotados

- Prompts e saídas guardados sem edição, para que a comparação entre rodadas possa ser
  conferida por quem lê.
- Instrução explícita para não inventar regras e marcar suposições.
- Nenhuma saída entrou no repositório sem revisão da equipe; defeitos apontados pela IA
  foram reproduzidos antes de virar correção.
- Testes automatizados (Jest, Supertest, Cucumber e Playwright) como verificação
  independente do código, gerado ou não com ajuda de IA.
- A completar: política sobre dados enviados às ferramentas (por exemplo, nenhum segredo ou
  dado pessoal real nos prompts).

## 6. Limitações observadas

- Com pouco contexto, a IA preenche as lacunas com o comportamento atual do código, o que
  esconde defeitos em vez de revelá-los.
- A IA não decide regra de negócio: as lacunas que ela listou (transições de status,
  permissões do gestor por órgão, obrigatoriedade da foto) precisaram de decisão da equipe.
- A completar: outras limitações percebidas no uso em código.
