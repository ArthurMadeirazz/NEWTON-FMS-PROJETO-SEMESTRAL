# 🔧 FMS MOTORES — Sistema de Gestão

> **Projeto desenvolvido na disciplina de Arquitetura de Aplicações Web**  
> Um sistema real, construído para resolver um problema real.

---

## 💡 Por que esse projeto existe?

Durante as aulas, comecei a pensar: *onde esse conhecimento se aplica no mundo real?*

Minha referência foi uma retífica de motores do meu pai no qual eu trabalho atualmente — o tipo de negócio que existe em toda cidade brasileira e que, na maioria das vezes, ainda funciona com **caderno, papel e memória do dono**. Quando um cliente chega perguntando o status do carro, o mecânico precisa parar o que está fazendo, folhear cadernos, ligar para alguém ou simplesmente não saber responder com precisão.

Esse é um **problema real, recorrente e sem solução acessível** para pequenos negócios do setor.

Foi aí que decidi aplicar tudo o que aprendi nas aulas para construir algo que pudesse **de fato ser usado** — não apenas um exercício acadêmico, mas uma plataforma que resolve dores concretas de um negócio concreto.

---

## 🛠️ O Problema que o Sistema Resolve

Uma retífica de motores lida diariamente com:

| Problema real | Como o sistema resolve |
|---|---|
| Não sabe quantas OS estão abertas | Dashboard com estatísticas em tempo real |
| Perde o histórico de clientes e veículos | Cadastro persistente com busca e filtros |
| Não controla peças usadas por serviço | OS vincula peças e desconta do estoque automaticamente |
| Não sabe em que etapa está o motor | 11 etapas de retífica com status individual |
| Não tem controle de prioridade | Fila de OS com níveis: baixa, normal, alta, urgente |
| Qualquer um acessa qualquer coisa | Perfis de acesso: admin e funcionário (RBAC) |
| Sem rastreabilidade | Cada ação registrada com usuário e data |

---



## 🚀 Demonstração rápida

```bash
# Clone e rode em 3 comandos
git clone https://github.com/seu-usuario/retifica-motores.git
cd retifica-motores/backend
npm install
 npm run dev

caso queira testar antes os endpoints: npm test
```

Acesse em: **http://localhost:3000**



---

## 🏗️ Arquitetura

O projeto segue **arquitetura em camadas**, inspirada em aplicações reais de mercado:

```
Requisição HTTP
       │
  [Middlewares]  ←── autenticação JWT, validação de entrada, erros
       │
   [Routes]      ←── rotas REST no plural, verbos HTTP corretos
       │
 [Controllers]   ←── só orquestram req/res (SRP)
       │
  [Services]     ←── regras de negócio isoladas (SRP + DIP)
       │
[Repositories]   ←── persistência abstraída (OCP + DIP)
       │
  [Models]       ←── schemas Mongoose com validações
       │
   MongoDB
```



---

## 📐 Princípios SOLID aplicados

| Princípio | Onde foi aplicado |
|---|---|
| **SRP** — Responsabilidade única | Controllers só orquestram, Services só aplicam regras, Repositories só persistem |
| **OCP** — Aberto/Fechado | `BaseRepository` pode ser estendido sem modificação |
| **DIP** — Inversão de dependência | Services dependem de interfaces (repositories), não de Models diretamente |
| **LSP** — Substituição de Liskov | Todo repository filho pode substituir o pai sem quebrar comportamento |
| **ISP** — Segregação de interfaces | Cada middleware tem responsabilidade única e focada |

Documentação completa com exemplos de código: [`SOLID.md`](./SOLID.md)

---





---



| URL | O que é |
|---|---|
| http://localhost:3000 | Frontend SPA |
| http://localhost:3000/api | API REST |
| http://localhost:3000/swagger | Documentação interativa |
| http://localhost:3000/api/health | Health check |

---





---



### Perfis (RBAC)

| Ação | funcionario | admin |
|---|:---:|:---:|
| Visualizar tudo | ✅ | ✅ |
| Criar registros | ✅ | ✅ |
| Editar registros | ✅ | ✅ |
| Excluir registros | ❌ | ✅ |
| Gerenciar usuários | ❌ | ✅ |

---

## 📡 Endpoints da API

### Clientes
```
GET    /api/clientes              → lista paginada com busca
GET    /api/clientes/:id          → detalhes + veículos do cliente
POST   /api/clientes              → cadastrar
PUT    /api/clientes/:id          → atualizar
PATCH  /api/clientes/:id          → atualizar parcial
PATCH  /api/clientes/:id/toggle-ativo
DELETE /api/clientes/:id          → apenas admin
```

### Ordens de Serviço
```
GET    /api/ordens-servico              → lista com filtros de status e prioridade
GET    /api/ordens-servico/estatisticas → totais por status
GET    /api/ordens-servico/:id          → detalhes completos
POST   /api/ordens-servico              → cria com 11 etapas automáticas
PATCH  /api/ordens-servico/:id/status          → altera status (valida transição)
PATCH  /api/ordens-servico/:id/etapas/:etapaId → atualiza etapa específica
POST   /api/ordens-servico/:id/pecas           → adiciona peça (desconta estoque)
DELETE /api/ordens-servico/:id          → apenas admin
```

### Veículos · Motores · Peças
```
GET / GET :id / POST / PUT :id / PATCH :id / DELETE :id
PATCH /api/pecas/:id/estoque  → ajuste de entrada/saída
```

---



## Reflexão final - Arthur Madeira Souza

Este projeto começou como uma atividade acadêmica e se tornou algo que eu realmente me orgulho. Aprendi que **arquitetura de software não é teoria** — é a diferença entre um sistema que funciona hoje e um que escala para amanhã.

Construí cada camada entendendo o *porquê*, não apenas o *como*. Quando apliquei SRP e percebi que meu Controller ficou com 10 linhas, ou quando usei DIP e consegui testar meu Service sem precisar do banco de dados rodando — esses foram momentos concretos de aprendizado.

O problema da retífica é real. A solução é funcional. O código é organizado e documentado. E o aprendizado ficou.

---

