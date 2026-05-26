# SOLID.md — Princípios SOLID Aplicados

Documento técnico descrevendo como os princípios SOLID foram aplicados no projeto **Retífica Motores API**.

---

## 1. SRP — Single Responsibility Principle
> _"Uma classe deve ter apenas um motivo para mudar."_

### Onde foi aplicado

| Arquivo | Responsabilidade única |
|---|---|
| `src/utils/ApiError.js` | Apenas representar e criar erros HTTP padronizados |
| `src/utils/responseHelper.js` | Apenas formatar respostas HTTP (success, created, paginated) |
| `src/middlewares/authMiddleware.js` | Apenas verificar autenticação JWT |
| `src/middlewares/errorMiddleware.js` | Apenas transformar erros em respostas JSON padronizadas |
| `src/middlewares/validationMiddleware.js` | Apenas validar entradas das requisições |
| `src/controllers/*.js` | Apenas orquestrar req/res, delegando lógica ao Service |
| `src/services/*.js` | Apenas aplicar regras de negócio |
| `src/repositories/*.js` | Apenas persistir e recuperar dados do MongoDB |

### Justificativa técnica

**Antes (violação de SRP):**
```js
// Controller fazendo tudo — lógica + persistência + formatação
app.post('/clientes', async (req, res) => {
  const existe = await Cliente.findOne({ cpfCnpj: req.body.cpfCnpj });
  if (existe) return res.status(409).json({ erro: 'CPF duplicado' });
  const c = await Cliente.create(req.body);
  res.status(201).json(c);
});
```

**Depois (SRP aplicado):**
```js
// Controller: só orquestra
async criar(req, res, next) {
  try {
    const cliente = await clienteService.criar(req.body); // regra de negócio no service
    return created(res, cliente);                         // formatação no helper
  } catch (err) { next(err); }                           // erro no middleware global
}

// Service: só a regra de negócio
async criar(dados) {
  const existente = await clienteRepository.findByCpfCnpj(dados.cpfCnpj);
  if (existente) throw ApiError.conflict(`CPF/CNPJ já cadastrado`);
  return clienteRepository.create(dados);
}
```

**Benefício:** Qualquer alteração na lógica de negócio afeta somente o Service. Alterações na API HTTP afetam somente o Controller. Zero acoplamento desnecessário.

---

## 2. OCP — Open/Closed Principle
> _"Entidades de software devem ser abertas para extensão, mas fechadas para modificação."_

### Onde foi aplicado

**`src/repositories/BaseRepository.js`** — Repositório base genérico:

```js
class BaseRepository {
  constructor(model) { this.model = model; }

  async findAll({ filter, pagina, limite, sort, populate } = {}) { ... }
  async findById(id, populate = []) { ... }
  async create(data) { ... }
  async updateById(id, data, options) { ... }
  async deleteById(id) { ... }
}
```

**`src/repositories/clienteRepository.js`** — Extensão sem modificação:

```js
class ClienteRepository extends BaseRepository {
  constructor() { super(Cliente); }

  // Novo comportamento adicionado SEM modificar a classe base
  async findByNomeOuCpf(termo) { ... }
  async findComVeiculos(id)    { ... }
}
```

**`src/middlewares/authMiddleware.js`** — `autorizar()` é aberta para extensão de perfis:

```js
// Aberta para extensão: autorizar('admin') ou autorizar('admin','supervisor','gerente')
const autorizar = (...perfis) => (req, res, next) => {
  if (!perfis.includes(req.usuario.perfil)) return next(ApiError.forbidden(...));
  next();
};
```

### Justificativa técnica

A `BaseRepository` implementa todas as operações CRUD genéricas. Ao adicionar uma nova entidade (ex: `Fornecedor`), basta criar `FornecedorRepository extends BaseRepository` — **sem alterar uma linha do código base**. Isso elimina regressões e facilita escalar o sistema.

---

## 3. DIP — Dependency Inversion Principle
> _"Módulos de alto nível não devem depender de módulos de baixo nível. Ambos devem depender de abstrações."_

### Onde foi aplicado

**Services dependem dos Repositories (abstração), não dos Models do Mongoose diretamente:**

```
clienteService.js
    ↓ depende de
clienteRepository.js  ←── abstração (BaseRepository + métodos específicos)
    ↓ depende de
Cliente (Model Mongoose) ←── detalhe concreto
```

```js
// ✅ CORRETO — Service depende da abstração (repository)
const clienteRepository = require('../repositories/clienteRepository');

class ClienteService {
  async criar(dados) {
    const existe = await clienteRepository.findByCpfCnpj(dados.cpfCnpj);
    // ...
  }
}

// ❌ ERRADO — Service dependendo diretamente do Model (detalhe concreto)
const Cliente = require('../models/Cliente');

class ClienteService {
  async criar(dados) {
    const existe = await Cliente.findOne({ cpfCnpj: dados.cpfCnpj }); // acoplamento direto!
  }
}
```

### Benefício nos testes

O DIP permite **mockar** facilmente os repositórios nos testes unitários:

```js
// tests/cliente.service.test.js
jest.mock('../src/repositories/clienteRepository', () => ({
  findByCpfCnpj: jest.fn(),
  create:        jest.fn(),
  // ...
}));
```

Sem o DIP, testar o Service exigiria um banco de dados real — violando o princípio de isolamento dos testes unitários.

---

## 4. LSP — Liskov Substitution Principle
> _"Objetos de uma classe derivada devem ser substituíveis por objetos da classe base."_

### Onde foi aplicado

Cada `*Repository` que estende `BaseRepository` pode ser usado em qualquer lugar que espera um `BaseRepository`. As assinaturas de `findAll`, `findById`, `create`, `updateById` e `deleteById` são respeitadas por todas as subclasses.

---

## 5. ISP — Interface Segregation Principle
> _"Clientes não devem ser forçados a depender de interfaces que não usam."_

### Onde foi aplicado

Os repositórios específicos expõem apenas os métodos necessários para cada entidade. Por exemplo, `UsuarioRepository` não tem `findByPlaca` (que seria absurdo), e `VeiculoRepository` não tem `compararSenha`.

O middleware `autorizar(...perfis)` é um decorator focado — não mistura autenticação com autorização (que é responsabilidade do `autenticar`).

---

## Resumo Visual

```
Requisição HTTP
      │
      ▼
 [Route]  ──────────────────── validationMiddleware (ISP: faz só validação)
      │                        authMiddleware (ISP: faz só autenticação)
      ▼
 [Controller] ──── SRP: só orquestra req/res
      │
      ▼
 [Service] ─────── SRP: só regras de negócio
      │             DIP: depende de abstrações (repositories)
      ▼
 [Repository] ──── OCP: base fechada, extensões abertas
      │             LSP: subclasses substituíveis
      ▼
 [Model / MongoDB]
```
