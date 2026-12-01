# Precificação e custos

> Versão 1.0 (30/11/2026). Complementa os blocos de Custos e Receitas do [Business Model Canvas](business-model-canvas.md) e o [Plano de Sustentabilidade](plano-de-sustentabilidade.pdf), que define o modelo de negócio sem valores. Aqui estão os números.

## Referência de mercado

O principal concorrente é o **Colab**, app de zeladoria usado por prefeituras brasileiras.

| Município | População (aprox.) | Valor pago ao Colab | Fonte |
| --- | --- | --- | --- |
| Araxá/MG (2023) | 110 mil | R$ 12.000/mês | [Portal Imbiara](https://portalimbiara.com.br/noticia/categoria/1/cidade/link/11978/colab-cidadao-incentiva-participacao-popular-e-gera-custo-mensal-de-r-12-mil-a-prefeitura-de-araxa) |
| Santo André/SP (2018) | 720 mil | R$ 33.000/mês | [DGABC](https://www.dgabc.com.br/Noticia/2915516/sto-andre-lanca-aplicativo-de-zeladoria) |
| Faixa geral (2018) | — | R$ 0,40 a R$ 1,50 por habitante/ano | [Projeto Draft](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/) |

O Colab tem mais funções (consultas públicas, enquetes, mais de 80 serviços). Por isso o Urbanize entra com preço abaixo dele nos municípios médios e grandes.

## Tabela de preços

| Porte | Mensalidade | Taxa de implantação | Comparação com o Colab |
| --- | --- | --- | --- |
| Pequeno (até 50 mil hab.) | R$ 4.500 | R$ 4.500 | Acima da faixa por habitante; não é o foco |
| Médio (50 mil a 300 mil) | R$ 8.000 | R$ 8.000 | Cerca de 2/3 do que Araxá paga |
| Grande (300 mil a 1 milhão) | R$ 17.000 | R$ 17.000 | Cerca de metade do que Santo André paga |
| Acima de 1 milhão (ex.: Recife) | Sob proposta | Sob proposta | — |

- **Suporte estendido:** +20% sobre a mensalidade, com SLA menor e reunião mensal de indicadores.
- **Contratação:** contratos anuais, por licitação (Lei nº 14.133/2021) ou, no piloto, pelo Marco Legal das Startups (LC nº 182/2021).

## Custos por município

Preços de infraestrutura consultados em 30/11/2026 ([Render](https://render.com/pricing), [Google Vision](https://cloud.google.com/vision/pricing), [Expo EAS](https://docs.expo.dev/billing/plans/)), com US$ 1 = R$ 5,50.

| Porte | Infraestrutura | Suporte | Impostos (15%) | **Custo total/mês** | **Margem** |
| --- | --- | --- | --- | --- | --- |
| Pequeno | R$ 53 | R$ 320 | R$ 675 | R$ 1.048 | 77% |
| Médio | R$ 210 | R$ 640 | R$ 1.200 | R$ 2.050 | 74% |
| Grande | R$ 606 | R$ 1.280 | R$ 2.550 | R$ 4.436 | 74% |

- **Infraestrutura:** servidor da API, Redis e disco no Render, mais o Google Vision por foto. Cada município tem a própria instância, porque o backend usa SQLite.
- **Suporte:** 4, 8 ou 16 horas por mês, a R$ 80/hora.
- **Conclusão:** a infraestrutura é a menor parte do custo. O que pesa é o suporte.

## Ponto de equilíbrio

**Custos fixos: R$ 38.000/mês** (equipe de 3 pessoas com encargos: R$ 30.000; contabilidade e jurídico: R$ 4.000; vendas: R$ 2.500; ferramentas: R$ 1.500).

| Cenário | Receita/mês | Resultado/mês |
| --- | --- | --- |
| 4 municípios médios | R$ 32.000 | −R$ 14.200 |
| 6 municípios médios | R$ 48.000 | −R$ 2.300 |
| **7 municípios médios** | **R$ 56.000** | **+R$ 3.650** |
| 12 municípios (4 pequenos, 6 médios, 2 grandes) | R$ 100.000 | +R$ 36.636 |

O modelo **se paga a partir de 7 municípios médios** e chega a cerca de **R$ 36 mil de lucro por mês com 12 municípios**, já com impostos.

Até o sétimo contrato a operação dá prejuízo. A taxa de implantação de cada município novo cobre parte desse período, e é preciso prever reserva ou investimento para cerca de 12 meses.

## Riscos

| Risco | Próximo passo |
| --- | --- |
| Uma instância por município (SQLite) faz o custo crescer com cada cliente | Migrar para PostgreSQL com separação por município |
| Venda para prefeitura demora meses | Começar com um piloto pelo Marco Legal das Startups |
| Concorrente estabelecido (Colab) | Preço menor e foco nos KPIs de atendimento |
| Preços ainda não validados com clientes | Validar a tabela com 2 ou 3 gestores municipais |
