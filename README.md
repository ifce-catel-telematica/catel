# CATEL Web Portal

Portal web do Centro Acadêmico de Telemática (CATEL) do IFCE — Campus Fortaleza.

Projeto desenvolvido para a disciplina **Metodologia de Protótipos** (Prof. André Luiz),
do curso de **Tecnologia em Telemática**, com base na modelagem UML 2.5.1.

O sistema centraliza a comunicação entre o CA e os alunos: publicação de avisos, envio
de sugestões e demandas, gestão de eventos com emissão de certificados validáveis por QR Code.

---

## Sumário

- [Visão do Projeto](#-visão-do-projeto)
- [Arquitetura (Padrão RUP)](#-arquitetura-padrão-rup)
- [Mapeamento dos Diagramas no Código](#-mapeamento-dos-diagramas-no-código)
- [Stack Tecnológica](#-stack-tecnológica)
- [Estrutura do Repositório](#-estrutura-do-repositório)
- [Pré-requisitos](#-pré-requisitos)
- [Setup do Ambiente](#-setup-do-ambiente)
- [Como Rodar](#-como-rodar)
- [Credenciais de Teste](#-credenciais-de-teste)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Regras de Negócio Implementadas](#-regras-de-negócio-implementadas)
- [Limitações Conhecidas](#-limitações-conhecidas)
- [Trabalhos Futuros](#-trabalhos-futuros)

---

## Visão do Projeto

O CATEL Web Portal atende dois atores principais:

- **Aluno**: autentica-se com e-mail institucional, personaliza o feed de notícias,
  consulta publicações, envia sugestões (com opção de anonimato) ou demandas formais,
  acompanha o status de cada solicitação via histórico e visualiza certificados emitidos.
- **Administrador (diretoria do CA)**: gerencia publicações (inclusive marcando como
  urgentes), analisa e encaminha solicitações, cria eventos e emite certificados.

O cidadão externo (visitante) pode validar a autenticidade de um certificado por meio
de um código único ou QR Code, sem precisar de login.

---

## Arquitetura (Padrão RUP)

O projeto segue a divisão clássica do RUP, exigida pelo diagrama de sequência:

| Camada | Padrão RUP | Implementação |
|---|---|---|
| **Fronteira** | «boundary» | Rotas HTTP no `apps/api/src/server.ts` + componentes React em `apps/web/src/` |
| **Controle** | «control» | Classes de serviço em `apps/api/src/services/` (`SolicitacaoService`, `AuthService`, etc.) |
| **Entidade** | «entity» | Models do Prisma em `packages/db/prisma/schema.prisma` |

O fluxo de uma requisição:

```
React Component (boundary)
    │  HTTP
    ▼
Rota Express (boundary)
    │  chamada de método
    ▼
Service (control)
    │  prisma.*
    ▼
Model (entity) → PostgreSQL
```

**Por que essa separação?** Cada camada tem uma responsabilidade única. O `server.ts` não
conhece SQL, o `Service` não conhece HTTP, e o `Model` não conhece regra de negócio. Isso
facilita testes, substituição de ORM e evolução independente do frontend.

---

## Mapeamento dos Diagramas no Código

### Diagramas de Sequência

| Diagrama | Implementação (Backend) | Implementação (Frontend) |
|---|---|---|
| 1. Autenticar com Google | `AuthService.login` | `pages/Login.tsx` + `contexts/AuthContext.tsx` |
| 2. Publicar e divulgar | `PublicacaoService.criarPublicacao` / `divulgarPublicacao` | `components/AdminPublicacaoForm.tsx` |
| 3. Enviar sugestão | `SolicitacaoService.enviarSugestao` | `components/SugestaoForm.tsx` |
| 4. Registrar demanda e acompanhar | `SolicitacaoService.registrarDemanda` / `consultarSolicitacoes` | `components/DemandaForm.tsx` + `SolicitacaoList.tsx` |
| 5. Emitir certificado | `CertificadoService.emitirCertificado` | `pages/Dashboard.tsx` (seção Admin) |
| 6. Validar certificado (sem login) | `CertificadoService.validarCertificado` | `pages/ValidarCertificado.tsx` |
| 7. Criar evento e sincronizar | `EventoService.criarEvento` / `sincronizar` | `components/AdminEventosList.tsx` |

### Diagramas de Estados

| Diagrama | Modelo Prisma | Serviço |
|---|---|---|
| 1. Solicitação | `enum StatusSolicitacao` | `SolicitacaoService.alterarStatus` (máquina de estados) |
| 2. Publicação | `enum StatusPublicacao` | `PublicacaoService.criarPublicacao` |
| 3. Vínculo de Sincronização | `model VinculoSincronizacao` | `EventoService.sincronizar` / `removerEvento` |
| 4. Divulgação em rede social | `enum SituacaoDivulgacao` | `PublicacaoService.divulgarPublicacao` |

---

## Stack Tecnológica

**Backend**
- Node.js 22 + TypeScript
- Express 5
- Prisma 7 (com driver adapter `@prisma/adapter-pg`)
- PostgreSQL 15
- JWT (`jsonwebtoken`) + `bcryptjs`
- `qrcode` (geração de QR Code em base64)

**Frontend**
- React 19 + TypeScript (via Vite)
- Tailwind CSS v4 (plugin oficial do Vite)
- Axios (cliente HTTP com interceptor JWT)
- React Router DOM (rotas pública e privada)

**Infraestrutura**
- Docker Compose (PostgreSQL local)
- pnpm workspaces (monorepo)

---

## 📸 Screenshots

### Autenticação institucional
![Tela de login](docs/screenshots/01-login.png)

### Painel do Aluno
![Dashboard do aluno com feed, sugestões e certificados](docs/screenshots/02-dashboard-aluno.png)

### Painel do Administrador
![Dashboard do admin com CMS e gestão de solicitações](docs/screenshots/03-dashboard-admin.png)

### Validação pública de certificado (sem login)
![Página pública de validação](docs/screenshots/04-validar-certificado.png)

### QR code do certificado
![Página pública de validação](docs/screenshots/05-certificado-qr.png)

---

## Estrutura do Repositório

```
catel/
├── docker-compose.yml           # PostgreSQL local
├── pnpm-workspace.yaml
├── apps/
│   ├── api/                     # Backend (Express + Prisma client)
│   │   └── src/
│   │       ├── server.ts        # Boundary: rotas HTTP
│   │       ├── middlewares/     # authMiddleware, adminMiddleware
│   │       └── services/        # Control: lógica de negócio
│   └── web/                     # Frontend (React + Vite)
│       └── src/
│           ├── components/      # Boundary: UI
│           ├── pages/           # Telas (Login, Dashboard, ValidarCertificado)
│           ├── contexts/        # AuthContext
│           └── services/        # Cliente Axios
└── packages/
    └── db/                      # Entity (schema Prisma + client singleton)
        ├── prisma/
        │   ├── schema.prisma
        │   └── seed.ts
        └── src/index.ts         # Exporta a instância do PrismaClient
```

---

## Pré-requisitos

- **Node.js 22+**
- **pnpm 10+** (`npm install -g pnpm`)
- **Docker** e **Docker Compose** (ou Podman + `podman-compose`)
- Portas livres: `3333` (backend), `5173` (frontend), `5432` (PostgreSQL)

---

## Setup do Ambiente

1. Clone o repositório:
   ```bash
   git clone <url-do-repositorio> catel
   cd catel
   ```

2. Instale as dependências de todos os pacotes do workspace:
   ```bash
   pnpm install
   ```

3. Suba o PostgreSQL local:
   ```bash
   docker compose up -d
   docker compose ps    # deve mostrar o serviço "db" como Up
   ```

4. Configure as variáveis de ambiente (veja a seção
   [Variáveis de Ambiente](#-variáveis-de-ambiente)). Em resumo: crie um arquivo
   `.env` com `DATABASE_URL` em `packages/db/` e em `apps/api/`.

5. Crie as tabelas e popule o banco:
   ```bash
   cd packages/db
   npx prisma db push
   npx prisma generate
   pnpm seed
   ```

---

## Como Rodar

Abra **três terminais** na raiz do projeto.

### Terminal 1 — Banco de Dados (se ainda não subiu)

```bash
docker compose up -d
```

### Terminal 2 — Backend

```bash
cd apps/api
pnpm dev
# 🚀 Servidor CATEL rodando na porta 3333
```

### Terminal 3 — Frontend

```bash
cd apps/web
pnpm dev
# ➜ Local: http://localhost:5173
```

Acesse **http://localhost:5173** no navegador.

---

## Credenciais de Teste

Criadas pelo `pnpm seed` em `packages/db`:

| Perfil | E-mail | Senha |
|---|---|---|
| Aluno | maria@aluno.ifce.edu.br | 123456 |
| Administrador | admin@aluno.ifce.edu.br | 123456 |

**Nota sobre autorização**: a permissão de admin é derivada da **relação** com a tabela
`Administrador` (e não da flag `isAdmin` do `Usuario`). Isso evita o problema clássico
de duas fontes de verdade dessincronizadas. A flag existe apenas como espelho, mantida
em transação pelo método `AuthService.promoverAAdmin`.

---

## Variáveis de Ambiente

O projeto usa **uma única variável obrigatória**, `DATABASE_URL`, consumida tanto pelo
`packages/db` (Prisma) quanto pelo `apps/api` (via `@catel/db`).

Crie um arquivo `.env` em **`packages/db/`** e outro em **`apps/api/`** com o mesmo conteúdo:

```
DATABASE_URL=postgresql://catel_user:catel_password@localhost:5432/catel_db?schema=public
```

Variáveis opcionais (com fallback no código):

| Variável | Valor padrão | Uso |
|---|---|---|
| `JWT_SECRET` | `catel-secret-dev` | Assinatura dos tokens JWT |
| `PORT` | `3333` | Porta do backend |

---

## Regras de Negócio Implementadas

| Código | Descrição | Onde |
|---|---|---|
| RN01 | Acesso restrito a e-mails `@aluno.ifce.edu.br` | `AuthService.login` / `registrar` |
| RN02 | Avisos urgentes fixados no topo, ignorando filtros | `PublicacaoService.listarFeed` |
| RN03 | Toda solicitação gera protocolo único | `SolicitacaoService.*` |
| RN04 | Demanda é sempre identificada (não anônima) | `SolicitacaoService.registrarDemanda` |
| RN05 | Sugestões podem ser anônimas (hash de referência) | `SolicitacaoService.enviarSugestao` |
| RN06 / RN13 | Certificado é único por aluno-evento | `CertificadoService.emitirCertificado` |
| RN07 | Validação pública de certificado | `CertificadoService.validarCertificado` |
| RN08 | Aluno vê apenas suas próprias solicitações | `SolicitacaoService.consultarSolicitacoes` |
| RN09 | Publicação criada/editada por admin | `PublicacaoService.criarPublicacao` |
| RN11 | Apenas admin altera status de solicitação | `adminMiddleware` |
| RN12 | Toda transição de status é registrada no histórico | `SolicitacaoService.alterarStatus` |
| RN15 | Divulgação em rede social aprovada por admin | `PublicacaoService.divulgarPublicacao` |

---

## Limitações Conhecidas

Para transparência acadêmica, os itens abaixo são **mockados** nesta versão:

1. **Google OAuth** — o login usa e-mail + senha (JWT local). A estrutura do
   `AuthService.login` está pronta para receber o `token OAuth` no lugar da senha,
   mas a integração real com o Google Cloud exige credenciais que não foram provisionadas.
2. **Google Calendar** — o `GoogleCalendarMockService` simula 85–90% de sucesso nas
   operações (criar, sincronizar, remover). O `EventoService` está pronto para ser plugado
   à API real: basta substituir a implementação do mock.
3. **Divulgação em redes sociais** — o `PublicacaoService.divulgarPublicacao` simula
   80% de sucesso (`Math.random()`). A estrutura do `Diagrama de Estados 4`
   (`Aguardando aprovação → Aprovada → Enviado/Falha`) está implementada.
4. **Serviço de Triagem IA** — o diagrama de sequência "Enviar Sugestão" menciona
   `ServiçoTriagemIA.sugerirCategoria()`, mas esta versão não a chama. A sugestão
   é registrada com a categoria inicial informada pelo aluno.
5. **Upload de anexos** — `Demanda.anexos` aceita URLs, mas o frontend não tem
   interface de upload ainda. A rota `POST /api/demandas` recebe o array.

---

## Trabalhos Futuros

- Integração real com Google OAuth e Google Calendar
- Testes automatizados (unitários nos serviços, integração nas rotas)
- Upload de anexos em demandas
- Notificações por e-mail ao mudar status de solicitação
- Deploy em produção (frontend em Vercel/Netlify; backend em Render/Railway;
  PostgreSQL em Neon/Supabase)
- Painel de indicadores para o admin (`IndicadorPublicacoes` do diagrama de classes)

---

## Autores

Desenvolvido por **Paulo Eliezer, Joyce Eduarda e Kaio Ferreira** como parte da avaliação da disciplina
**Metodologia de Protótipos** — IFCE, Tecnologia em Telemática.

Orientação: **Prof. André Luiz**.
