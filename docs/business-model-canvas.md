# Business Model Canvas

<img width="1920" height="1080" alt="Navy Blue and White Friendly Rounded Business Model Canvas URBANIZE" src="https://github.com/user-attachments/assets/2022973e-6fc7-4309-b1e5-f43392a3df1d" />

> Versão 2.0 (30/11/2026), atualizada para o produto da U2. Detalhes de preços e custos em [precificacao-e-custos.md](precificacao-e-custos.md).

## Detalhamento dos Blocos

### 1. Parcerias-Chave
- Google Cloud: API Google Vision para triagem de imagens (opcional; sem ela, vale a categoria escolhida no app).
- Render: hospedagem da API e do Redis.
- Expo/EAS: build do app, atualizações OTA e envio de push.
- Prefeituras e Secretarias: parcerias locais para validação do sistema.
- Associações de moradores: divulgação do app nos bairros.
- Lojas de Apps: Google Play Store e Apple App Store.

### 2. Atividades-Chave
* Desenvolvimento do app mobile (Expo) e da API REST (Express/Prisma).
* Aprimoramento contínuo do algoritmo de triagem inteligente.
* Segurança e LGPD: anonimização de dados, links assinados e backup cifrado.
* Gestão de licitações B2G e suporte técnico.

### 3. Recursos-Chave
* Código-fonte da plataforma (Mobile + Backend Express).
* Algoritmo de classificação e integração com Google Vision API.
* Banco de dados histórico de demandas e métricas.
* Equipe de engenharia de software e vendas públicas.

### 4. Propostas de Valor
- Para Cidadãos: abertura rápida de chamados com foto, triagem automatizada por IA, acompanhamento transparente por timeline, aviso a cada mudança de status e consulta offline.
- Para Gestores: fila centralizada de chamados, direcionamento automático de demandas ao órgão correto, painel analítico de métricas, histórico auditável, LGPD e backup inclusos.

### 5. Relacionamento com Clientes
- Cidadãos: atendimento automatizado *self-service* e notificações ativas de status.
- Gestores: suporte técnico B2G dedicado, treinamento de equipes e contratos com garantia de SLA.

### 6. Canais
* App Mobile Nativo (iOS e Android via Expo).
* API REST documentada para integração com sistemas legados das prefeituras.
* Vendas diretas B2G e editais de inovação pública.
* APK pelo EAS no piloto e versão web.

### 7. Segmentos de Clientes
- Cidadãos: residentes urbanos que reportam problemas de zeladoria (buracos, iluminação, lixo).
- Gestores Públicos (B2G): Prefeituras e Secretarias Municipais de Obras e Serviços. Foco: municípios de 50 mil a 300 mil habitantes.

### 8. Estrutura de Custos
* Servidores de nuvem, banco de dados persistente e cache em Redis.
* Custo por chamada na API de visão computacional (Google Vision).
* Custos com equipe técnica, produto e suporte.
* Despesas operacionais e jurídicas com licitações.

### 9. Fontes de Receita
- Assinatura SaaS B2G por porte do município: R$ 4.500 / R$ 8.000 / R$ 17.000 por mês.
- Taxa de implantação: taxa única de implantação e integração com sistemas locais.
- Suporte estendido (+20%): planos pagos com garantia de SLA e relatórios avançados.

## Mudanças em relação à versão 1.1 (14/09)

| Bloco | O que mudou |
| --- | --- |
| Parcerias-Chave | Render, Expo/EAS e associações de moradores; Google Vision passa a ser opcional |
| Atividades-Chave | Segurança e LGPD com anonimização, links assinados e backup cifrado |
| Propostas de Valor | Aviso de status, consulta offline, histórico auditável, LGPD e backup |
| Canais | APK pelo EAS no piloto e versão web |
| Segmentos | Foco em municípios de 50 mil a 300 mil habitantes |
| Fontes de Receita | Preços por porte do município e suporte estendido |
