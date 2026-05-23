// ─── veiculoRoutes.js ─────────────────────────────────────────────────────────
const veiculoRouter = require('express').Router();
const { veiculoController } = require('../controllers/veiculoController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { validarVeiculo, validarId } = require('../middlewares/validationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Veículos
 *   description: Gerenciamento de veículos dos clientes
 */

/**
 * @swagger
 * /api/veiculos:
 *   get:
 *     summary: Listar veículos (filtrar por ?cliente=id)
 *     tags: [Veículos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: cliente
 *         schema: { type: string }
 *       - in: query
 *         name: pagina
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limite
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Lista de veículos
 */
veiculoRouter.get('/', autenticar, veiculoController.listar.bind(veiculoController));

/**
 * @swagger
 * /api/veiculos/{id}:
 *   get:
 *     summary: Buscar veículo por ID
 *     tags: [Veículos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Veículo encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Veiculo'
 */
veiculoRouter.get('/:id', autenticar, validarId, veiculoController.buscarPorId.bind(veiculoController));

/**
 * @swagger
 * /api/veiculos:
 *   post:
 *     summary: Cadastrar veículo
 *     tags: [Veículos]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VeiculoInput'
 *     responses:
 *       201:
 *         description: Veículo criado
 */
veiculoRouter.post('/', autenticar, validarVeiculo, veiculoController.criar.bind(veiculoController));
veiculoRouter.put('/:id', autenticar, validarId, veiculoController.atualizar.bind(veiculoController));
veiculoRouter.patch('/:id', autenticar, validarId, veiculoController.atualizar.bind(veiculoController));

/**
 * @swagger
 * /api/veiculos/{id}:
 *   delete:
 *     summary: Remover veículo (apenas admin)
 *     tags: [Veículos]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Veículo removido
 */
veiculoRouter.delete('/:id', autenticar, autorizar('admin'), validarId, veiculoController.remover.bind(veiculoController));

module.exports = veiculoRouter;
