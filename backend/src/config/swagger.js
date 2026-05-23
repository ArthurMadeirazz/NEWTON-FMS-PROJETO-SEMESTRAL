const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Retífica Motores API',
      version: '1.0.0',
      description: `
# API REST para Gerenciamento de Retífica de Motores

Sistema completo para controle de **clientes**, **veículos**, **motores**, 
**ordens de serviço**, **peças** e **usuários**.

## Autenticação
A maioria das rotas requer autenticação via **JWT Bearer Token**.
1. Crie um usuário em \`POST /api/usuarios/registro\`
2. Faça login em \`POST /api/usuarios/login\`
3. Use o token retornado no header: \`Authorization: Bearer {token}\`

## Perfis de Acesso
- **admin**: acesso total (CRUD completo)
- **funcionario**: acesso de leitura e criação, sem exclusão
      `,
      contact: {
        name: 'Suporte Retífica Motores',
        email: 'suporte@retificamotores.com',
      },
      license: { name: 'MIT' },
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Desenvolvimento' },
      { url: 'http://localhost:3001', description: 'Docker' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtido no endpoint de login',
        },
      },
      schemas: {
        // ── Cliente ──────────────────────────────────────────────────────────
        ClienteInput: {
          type: 'object',
          required: ['nome', 'cpfCnpj', 'telefone'],
          properties: {
            nome:     { type: 'string', example: 'João da Silva' },
            cpfCnpj:  { type: 'string', example: '123.456.789-00' },
            email:    { type: 'string', format: 'email', example: 'joao@email.com' },
            telefone: { type: 'string', example: '(31) 99999-0000' },
            endereco: {
              type: 'object',
              properties: {
                rua:        { type: 'string', example: 'Rua das Flores' },
                numero:     { type: 'string', example: '123' },
                complemento:{ type: 'string', example: 'Apto 2' },
                bairro:     { type: 'string', example: 'Centro' },
                cidade:     { type: 'string', example: 'Belo Horizonte' },
                estado:     { type: 'string', example: 'MG' },
                cep:        { type: 'string', example: '30000-000' },
              },
            },
          },
        },
        Cliente: {
          allOf: [
            { $ref: '#/components/schemas/ClienteInput' },
            {
              type: 'object',
              properties: {
                _id:       { type: 'string', example: '64a1b2c3d4e5f6789abc0001' },
                ativo:     { type: 'boolean', example: true },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Veículo ──────────────────────────────────────────────────────────
        VeiculoInput: {
          type: 'object',
          required: ['placa', 'marca', 'modelo', 'ano', 'cliente'],
          properties: {
            placa:   { type: 'string', example: 'ABC-1234' },
            marca:   { type: 'string', example: 'Volkswagen' },
            modelo:  { type: 'string', example: 'Gol' },
            ano:     { type: 'integer', example: 2015 },
            cor:     { type: 'string', example: 'Prata' },
            cliente: { type: 'string', example: '64a1b2c3d4e5f6789abc0001' },
          },
        },
        Veiculo: {
          allOf: [
            { $ref: '#/components/schemas/VeiculoInput' },
            {
              type: 'object',
              properties: {
                _id:       { type: 'string' },
                motor:     { $ref: '#/components/schemas/Motor' },
                createdAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Motor ────────────────────────────────────────────────────────────
        MotorInput: {
          type: 'object',
          required: ['codigo', 'tipo', 'cilindradas', 'veiculo'],
          properties: {
            codigo:      { type: 'string', example: 'EA111-1.0' },
            tipo:        { type: 'string', enum: ['gasolina','diesel','flex','elétrico','híbrido'], example: 'flex' },
            cilindradas: { type: 'number', example: 1.0 },
            potencia:    { type: 'number', example: 75 },
            torque:      { type: 'number', example: 95 },
            numeroSerie: { type: 'string', example: 'SN123456789' },
            veiculo:     { type: 'string', example: '64a1b2c3d4e5f6789abc0002' },
          },
        },
        Motor: {
          allOf: [
            { $ref: '#/components/schemas/MotorInput' },
            {
              type: 'object',
              properties: {
                _id:       { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Peça ─────────────────────────────────────────────────────────────
        PecaInput: {
          type: 'object',
          required: ['nome', 'codigo', 'precoUnitario'],
          properties: {
            nome:          { type: 'string', example: 'Pistão 1.0 STD' },
            codigo:        { type: 'string', example: 'PST-1000-STD' },
            descricao:     { type: 'string', example: 'Pistão standard para motor 1.0' },
            precoUnitario: { type: 'number', example: 89.90 },
            estoque:       { type: 'integer', example: 20 },
          },
        },
        Peca: {
          allOf: [
            { $ref: '#/components/schemas/PecaInput' },
            {
              type: 'object',
              properties: {
                _id:    { type: 'string' },
                ativo:  { type: 'boolean' },
              },
            },
          ],
        },
        // ── Ordem de Serviço ─────────────────────────────────────────────────
        OrdemServicoInput: {
          type: 'object',
          required: ['cliente', 'veiculo'],
          properties: {
            cliente:     { type: 'string', example: '64a1b2c3d4e5f6789abc0001' },
            veiculo:     { type: 'string', example: '64a1b2c3d4e5f6789abc0002' },
            descricao:   { type: 'string', example: 'Retífica completa do motor 1.0' },
            prioridade:  { type: 'string', enum: ['baixa','normal','alta','urgente'], example: 'normal' },
            previsaoEntrega: { type: 'string', format: 'date', example: '2025-02-01' },
          },
        },
        OrdemServico: {
          allOf: [
            { $ref: '#/components/schemas/OrdemServicoInput' },
            {
              type: 'object',
              properties: {
                _id:    { type: 'string' },
                numero: { type: 'string', example: 'OS-2025-00042' },
                status: { type: 'string', enum: ['aberta','em_andamento','aguardando_peca','concluida','entregue','cancelada'] },
                etapas: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      nome:      { type: 'string' },
                      status:    { type: 'string' },
                      tecnico:   { type: 'string' },
                      inicio:    { type: 'string', format: 'date-time' },
                      fim:       { type: 'string', format: 'date-time' },
                      observacao:{ type: 'string' },
                    },
                  },
                },
                pecasUtilizadas: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      peca:       { type: 'string' },
                      quantidade: { type: 'integer' },
                      precoUnit:  { type: 'number' },
                    },
                  },
                },
                valorTotal: { type: 'number', example: 1250.00 },
                createdAt:  { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Usuário ──────────────────────────────────────────────────────────
        UsuarioRegistro: {
          type: 'object',
          required: ['nome', 'email', 'senha'],
          properties: {
            nome:  { type: 'string', example: 'Admin Sistema' },
            email: { type: 'string', example: 'admin@retifica.com' },
            senha: { type: 'string', example: 'Senha@123', minLength: 6 },
            perfil:{ type: 'string', enum: ['admin','funcionario'], example: 'funcionario' },
          },
        },
        UsuarioLogin: {
          type: 'object',
          required: ['email', 'senha'],
          properties: {
            email: { type: 'string', example: 'admin@retifica.com' },
            senha: { type: 'string', example: 'Senha@123' },
          },
        },
        // ── Respostas Genéricas ───────────────────────────────────────────────
        Paginacao: {
          type: 'object',
          properties: {
            data:       { type: 'array', items: {} },
            total:      { type: 'integer' },
            pagina:     { type: 'integer' },
            limite:     { type: 'integer' },
            totalPaginas:{ type: 'integer' },
          },
        },
        Erro: {
          type: 'object',
          properties: {
            status:  { type: 'string', example: 'error' },
            message: { type: 'string', example: 'Recurso não encontrado' },
            errors:  { type: 'array', items: { type: 'object' } },
          },
        },
        Sucesso: {
          type: 'object',
          properties: {
            status:  { type: 'string', example: 'success' },
            message: { type: 'string', example: 'Operação realizada com sucesso' },
            data:    { type: 'object' },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
