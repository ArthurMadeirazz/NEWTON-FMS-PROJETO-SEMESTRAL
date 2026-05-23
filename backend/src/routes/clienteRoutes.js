const router = require('express').Router();
const ctrl   = require('../controllers/clienteController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { validarCliente, validarId } = require('../middlewares/validationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Clientes
 *   description: Gerenciamento de clientes da retífica
 */

/**
 * @swagger
 * /api/clientes:
 *   get:
 *     summary: Listar clientes com paginação
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: pagina
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limite
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: busca
 *         schema: { type: string }
 *         description: Busca por nome, CPF/CNPJ ou e-mail
 *     responses:
 *       200:
 *         description: Lista paginada de clientes
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Paginacao'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Cliente'
 */
router.get('/', autenticar, ctrl.listar.bind(ctrl));

/**
 * @swagger
 * /api/clientes/{id}:
 *   get:
 *     summary: Buscar cliente por ID (inclui veículos)
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Cliente encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Cliente'
 *       404:
 *         description: Cliente não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro'
 */
router.get('/:id', autenticar, validarId, ctrl.buscarPorId.bind(ctrl));

/**
 * @swagger
 * /api/clientes:
 *   post:
 *     summary: Cadastrar novo cliente
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClienteInput'
 *           example:
 *             nome: "João da Silva"
 *             cpfCnpj: "123.456.789-00"
 *             email: "joao@email.com"
 *             telefone: "(31) 99999-0000"
 *             endereco:
 *               rua: "Rua das Flores"
 *               numero: "123"
 *               cidade: "Belo Horizonte"
 *               estado: "MG"
 *     responses:
 *       201:
 *         description: Cliente criado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Sucesso'
 *       400:
 *         description: Dados inválidos
 *       409:
 *         description: CPF/CNPJ já cadastrado
 */
router.post('/', autenticar, validarCliente, ctrl.criar.bind(ctrl));

/**
 * @swagger
 * /api/clientes/{id}:
 *   put:
 *     summary: Atualizar cliente completamente
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClienteInput'
 *     responses:
 *       200:
 *         description: Cliente atualizado
 *       404:
 *         description: Cliente não encontrado
 */
router.put('/:id', autenticar, validarId, validarCliente, ctrl.atualizar.bind(ctrl));

/**
 * @swagger
 * /api/clientes/{id}:
 *   patch:
 *     summary: Atualizar cliente parcialmente
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClienteInput'
 *     responses:
 *       200:
 *         description: Cliente atualizado
 */
router.patch('/:id', autenticar, validarId, ctrl.atualizar.bind(ctrl));

/**
 * @swagger
 * /api/clientes/{id}/toggle-ativo:
 *   patch:
 *     summary: Ativar/desativar cliente
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Status alterado
 */
router.patch('/:id/toggle-ativo', autenticar, validarId, ctrl.ativarDesativar.bind(ctrl));

/**
 * @swagger
 * /api/clientes/{id}:
 *   delete:
 *     summary: Remover cliente (apenas admin)
 *     tags: [Clientes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Cliente removido
 *       403:
 *         description: Acesso negado
 */
router.delete('/:id', autenticar, autorizar('admin'), validarId, ctrl.remover.bind(ctrl));

module.exports = router;
