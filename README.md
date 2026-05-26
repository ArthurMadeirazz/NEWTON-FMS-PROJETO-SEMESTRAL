# 🔧 Retífica Motores — Sistema de Gestão

> Plataforma fullstack para gerenciamento completo de uma retífica de motores.  
> Desenvolvida com **Node.js · Express · MongoDB · Mongoose · JWT**.

---

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Instalação Local](#instalação-local)
- [Configuração .env](#configuração-env)
- [Execução](#execução)
- [Testes](#testes)
- [Docker](#docker)
- [Swagger / API Docs](#swagger--api-docs)
- [Endpoints da API](#endpoints-da-api)
- [Estrutura de Pastas](#estrutura-de-pastas)

---

## Sobre o Projeto

Sistema completo para controlar todas as operações de uma retífica de motores:

- **Clientes** — cadastro com endereço, CPF/CNPJ, status ativo/inativo
- **Veículos** — vinculados a clientes, com placa, marca, modelo e ano
- **Motores** — especificações técnicas vinculadas a veículos
- **Ordens de Serviço** — fluxo completo com 11 etapas de retífica, controle de status e prioridade
- **Peças** — estoque com ajuste de entrada/saída e uso vinculado a OS
- **Usuários** — autenticação JWT com RBAC (admin / funcionário)

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express 4 |
| Banco de dados | MongoDB 7 + Mongoose 8 |
| Autenticação | JSON Web Token (JWT) + bcryptjs |
| Documentação | Swagger UI + OpenAPI 3.0 |
| Validação | express-validator |
| Segurança | helmet + cors |
| Testes | Jest |
| Containerização | Docker + Docker Compose |
| Frontend | HTML5 + CSS3 + JavaScript (SPA vanilla) |

---

## Arquitetura

O projeto segue **arquitetura em camadas** com princípios **SOLID**:

```
HTTP Request
    │
    ├── Middlewares (auth, validation, error)
    │
    ├── Routes  →  Controllers
    │                   │
    │               Services  (regras de negócio — SRP)
    │                   │
    │               Repositories  (persistência — DIP/OCP)
    │                   │
    │               Models (Mongoose schemas)
    │
    └── MongoDB
```

Veja o arquivo [SOLID.md](./SOLID.md) para descrição completa dos princípios aplicados.

---

## Instalação Local

### Pré-requisitos

- Node.js >= 18
- MongoDB em execução local (porta 27017)
- npm ou yarn

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/retifica-motores.git
cd retifica-motores

# 2. Instale as dependências do backend
cd backend
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env conforme necessário
```

---

## Configuração .env

Crie o arquivo `backend/.env` com base no `.env.example`:

```env
# Servidor
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/retifica_motores

# JWT
JWT_SECRET=seu_segredo_super_secreto_aqui
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=*
```

---

## Execução

### Desenvolvimento (com hot-reload)

```bash
cd backend
npm run dev
```

### Produção

```bash
cd backend
npm start
```

Acesse:
- **Frontend:** http://localhost:3000
- **API:** http://localhost:3000/api
- **Swagger:** http://localhost:3000/swagger
- **Health:** http://localhost:3000/api/health

---

## Testes

```bash
cd backend

# Executar todos os testes com cobertura
npm test

# Modo watch (desenvolvimento)
npm run test:watch
```

**Cobertura dos testes:**

| Arquivo | Cenários testados |
|---|---|
| `clienteService` | Criar com sucesso · Buscar por ID com sucesso · CPF duplicado · ID inexistente |
| `ordemServicoService` | Criar OS válida · Buscar OS existente · Cliente inexistente · ID inválido · Transição de status inválida |

---

## Docker

### Subir tudo com Docker Compose

```bash
# Na raiz do projeto
docker-compose up -d

# Verificar logs
docker-compose logs -f api

# Derrubar
docker-compose down
```

Serviços:
- **API:** http://localhost:3000
- **MongoDB:** localhost:27017

---

## Swagger / API Docs

A documentação completa da API está disponível em:

```
http://localhost:3000/swagger
```

### Como usar o Swagger

1. Acesse `/swagger`
2. Expanda **Usuários → POST /api/usuarios/registro** e crie um usuário
3. Faça login em **POST /api/usuarios/login**
4. Copie o `token` retornado
5. Clique em **Authorize** (🔒) no topo da página
6. Cole `Bearer {seu_token}` e confirme
7. Agora todos os endpoints autenticados funcionarão

---

## Endpoints da API

### Autenticação

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| POST | `/api/usuarios/registro` | Registrar usuário | ❌ |
| POST | `/api/usuarios/login` | Login + JWT | ❌ |
| GET | `/api/usuarios/perfil` | Meu perfil | ✅ |

### Clientes

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/clientes` | Listar (paginado + busca) | ✅ |
| GET | `/api/clientes/:id` | Buscar (com veículos) | ✅ |
| POST | `/api/clientes` | Criar | ✅ |
| PUT | `/api/clientes/:id` | Atualizar | ✅ |
| PATCH | `/api/clientes/:id` | Atualizar parcial | ✅ |
| PATCH | `/api/clientes/:id/toggle-ativo` | Ativar/desativar | ✅ |
| DELETE | `/api/clientes/:id` | Remover | 🔐 admin |

### Ordens de Serviço

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/ordens-servico` | Listar (filtros + paginação) | ✅ |
| GET | `/api/ordens-servico/estatisticas` | Stats por status | ✅ |
| GET | `/api/ordens-servico/:id` | Detalhes completos | ✅ |
| POST | `/api/ordens-servico` | Criar (11 etapas automáticas) | ✅ |
| PUT/PATCH | `/api/ordens-servico/:id` | Atualizar | ✅ |
| PATCH | `/api/ordens-servico/:id/status` | Alterar status (com validação) | ✅ |
| PATCH | `/api/ordens-servico/:id/etapas/:etapaId` | Atualizar etapa | ✅ |
| POST | `/api/ordens-servico/:id/pecas` | Adicionar peça (desconta estoque) | ✅ |
| DELETE | `/api/ordens-servico/:id` | Remover | 🔐 admin |

### Veículos, Motores, Peças

Todos possuem CRUD completo:  
`GET /` · `GET /:id` · `POST /` · `PUT /:id` · `PATCH /:id` · `DELETE /:id`

Peças também possuem: `PATCH /pecas/:id/estoque`

---

## Estrutura de Pastas

```
retifica-motores/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # Conexão MongoDB
│   │   │   └── swagger.js           # Configuração OpenAPI
│   │   ├── controllers/             # Camada HTTP (SRP)
│   │   ├── services/                # Regras de negócio (SRP + DIP)
│   │   ├── repositories/            # Persistência (OCP + DIP)
│   │   │   └── BaseRepository.js    # Repositório genérico
│   │   ├── models/                  # Schemas Mongoose
│   │   ├── middlewares/             # Auth, Validation, Error
│   │   ├── routes/                  # Rotas + docs Swagger
│   │   └── utils/                   # ApiError, responseHelper, validators
│   ├── tests/                       # Testes unitários Jest
│   ├── Dockerfile
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html                   # SPA shell
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js                   # Camada de API (fetch)
│       ├── router.js                # SPA router + Toast + Modal
│       ├── app.js                   # Bootstrap + Dashboard
│       ├── clientes.js              # View de Clientes
│       ├── ordens.js                # View de Ordens de Serviço
│       ├── veiculos.js              # View de Veículos
│       └── pecas.js                 # View de Peças
├── docker-compose.yml
├── SOLID.md                         # Documentação dos princípios SOLID
└── README.md
```

---

## Fluxo de Status das OS

```
aberta → em_andamento → aguardando_peca → em_andamento
                      ↘ concluida → entregue
       ↘ cancelada
```

---

## Perfis de Acesso (RBAC)

| Ação | funcionario | admin |
|---|:---:|:---:|
| Listar / Visualizar | ✅ | ✅ |
| Criar | ✅ | ✅ |
| Editar | ✅ | ✅ |
| Excluir | ❌ | ✅ |
| Gerenciar usuários | ❌ | ✅ |

---

## Licença

MIT © 2025 — Retífica Motores
