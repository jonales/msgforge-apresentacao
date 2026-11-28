<p align="center">
  <img src="prints/02-instancias.png" alt="Lista de instâncias no Manager da Msgforge" width="100%">
</p>

# Msgforge

Plataforma de atendimento e automação para **WhatsApp**, **Telegram** e **marketplaces**. Uma API REST conecta os números e
entrega os eventos para outros sistemas; o **Manager**, painel web que vem junto, deixa a equipe operar tudo pelo
navegador: conexões, conversas, catálogo de produtos, perguntas e pós-venda do Mercado Livre e agentes de IA que respondem
pelos canais.

<!-- ATUALIZACAO:INICIO -->
Prints gerados em **28 de novembro de 2026 às 12:12**, com a Msgforge no commit `58acbea` (28 de novembro de 2026 às 12:04): _feat(manager): tags coloridas por canal/marketplace e painel adaptado ao Telegram e Cloud API_.
<!-- ATUALIZACAO:FIM -->

## O que faz

- **Canais de mensagem.** WhatsApp pelo aparelho (QR code ou código de pareamento), Cloud API oficial do WhatsApp e bots
  do Telegram. Cada número ou bot é uma *instância*, com estado ao vivo e reconexão sozinha.
- **API e eventos.** Texto, mídia, áudio de voz, localização, contatos, reações, enquetes, botões e listas; grupos
  completos. Os eventos saem por webhook, RabbitMQ, WebSocket, SQS ou Kafka, em ordem e com nova tentativa, guardados
  numa fila no banco que sobrevive a quedas.
- **Catálogo unificado.** Produtos e variações da organização num lugar só, alimentados à mão, pela API ou pela
  sincronização dos marketplaces. Os agentes de IA consultam o catálogo para responder.
- **Marketplaces.** Contas do Mercado Livre (e Shopee) conectadas por OAuth: anúncios com preço, estoque e pausa editados
  pelo painel, perguntas pré-venda com rascunho de resposta por IA e aprovação humana, e mensagens de pós-venda com o
  contexto do pedido.
- **Automação com IA.** Agentes reutilizáveis, ligados a qualquer modelo compatível com a API da OpenAI (inclusive um
  modelo local). Consultam o catálogo, passam a conversa para um atendente quando precisam e podem seguir um fluxo
  desenhado num editor visual (mensagens, espera de resposta, condições, chamadas HTTP, etapas de IA).
- **Equipe.** Organizações, usuários, papéis com permissões finas e escopo por instância; assinatura do atendente nas
  respostas, auditoria de quem fez o quê, login com segundo fator (TOTP) e chaves de API por organização.
- **Alertas por e-mail.** SMTP configurado pelo painel, modelos editáveis e regras de disparo: instância caiu, voltou,
  webhook falhando, resumo diário. O cliente final pode conectar o próprio número por um link isolado, sem entrar no painel.

## Telas

### Instâncias e conexão

| Nova instância, passo a passo | Visão geral da instância |
|---|---|
| ![Criação guiada de instância](prints/03-nova-instancia.png) | ![Visão geral da instância](prints/04-visao-geral.png) |
| **Conexão e link para o cliente** | **Webhook e eventos** |
| ![Tela de conexão](prints/05-conexao.png) | ![Configuração de webhook](prints/06-webhook.png) |

<details>
<summary>Configurações de chamadas</summary>

![Configurações de chamadas](prints/07-configuracoes-chamadas.png)

</details>

### Catálogo e marketplaces

Os dados abaixo são de uma conta de teste do Mercado Livre.

| Catálogo unificado | Contas conectadas |
|---|---|
| ![Catálogo de produtos](prints/08-catalogo.png) | ![Contas de marketplace](prints/09-marketplaces.png) |
| **Anúncios: preço, estoque e pausa** | **Perguntas com rascunho da IA** |
| ![Controle de anúncios](prints/10-anuncios.png) | ![Perguntas pré-venda](prints/11-perguntas.png) |

![Atendimento pós-venda](prints/12-pos-venda.png)

### Automação com IA

| Agentes | Configuração do agente |
|---|---|
| ![Lista de agentes de IA](prints/13-automacao-ia.png) | ![Configuração do agente](prints/14-agente-ia.png) |

<details>
<summary>Editor visual de fluxo</summary>

![Editor visual de fluxo](prints/15-fluxo-visual.png)

</details>

### Equipe e alertas

| Usuários | Papéis e permissões | Regras de e-mail |
|---|---|---|
| ![Usuários](prints/16-usuarios.png) | ![Papéis](prints/17-papeis.png) | ![Regras de disparo de e-mail](prints/18-regras-email.png) |

### Tema escuro

| Instâncias | Perguntas |
|---|---|
| ![Instâncias no tema escuro](prints/19-escuro-instancias.png) | ![Perguntas no tema escuro](prints/20-escuro-perguntas.png) |

### Celular

| Instâncias | Visão geral | Catálogo |
|---|---|---|
| <img src="prints/21-celular-instancias.png" width="260" alt="Instâncias no celular"> | <img src="prints/22-celular-visao-geral.png" width="260" alt="Visão geral no celular"> | <img src="prints/23-celular-catalogo.png" width="260" alt="Catálogo no celular"> |

<details>
<summary>Login</summary>

![Login](prints/01-login.png)

</details>

## Números do projeto

<!-- NUMEROS:INICIO -->
| | |
|---|--:|
| Rotas públicas da API (contrato fixado em teste) | 47 |
| Telas do Manager | 40 |
| Classes Java | 244 |
| Linhas de código Java (sem testes) | 31.279 |
| Testes unitários | 70 |
| Testes de integração | 43 |
| Decisões de arquitetura (ADRs) | 29 |
| Migrations do banco | 30 |
| Commits | 311 |
<!-- NUMEROS:FIM -->

## Tecnologia

Java 25 e Spring Boot 4.1, com PostgreSQL, Redis e RabbitMQ. O Manager é renderizado no servidor (Thymeleaf e htmx), sem
etapa de build de front-end, com atualização ao vivo por SSE. A conexão com o WhatsApp Web roda dentro da própria
aplicação, sem serviço externo. Sobe inteira com `docker compose`.

Licença AGPL-3.0, com licença comercial disponível.

---

## Manutenção deste repositório

Os prints, a data no topo e a tabela de números são gerados por `scripts/atualizar.sh`, a partir da Msgforge rodando
localmente e do repositório `msgforge-api` ao lado deste. O resto do README é escrito à mão: ao entregar uma funcionalidade
nova, acrescente a descrição e, se houver tela nova, o print em `scripts/capturar.mjs`.

```bash
bash scripts/atualizar.sh               # prints + README, commit e push
SEM_PUSH=1 bash scripts/atualizar.sh    # só o commit local
```

- **De onde vêm os prints:** `MSGFORGE_URL` (padrão `http://localhost:8080`). A chave global é lida do contêiner local
  ou de `MSGFORGE_KEY`, e nunca é gravada.
- **Privacidade:** fotos de perfil viram iniciais, telefones aparecem só com os 4 últimos dígitos, e as telas de
  conversas e de auditoria ficam de fora.
