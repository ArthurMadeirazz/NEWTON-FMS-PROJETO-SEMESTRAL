const router = require('express').Router();
const ctrl   = require('../controllers/pecaController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { validarPeca, validarId } = require('../middlewares/validationMiddleware');
const { body } = require('express-validator');
const { validar } = require('../middlewares/validationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Peças
 *   description: Estoque de peças utilizadas na retífica
 */

/**
 * @swagger
 * /api/pecas:
 *   get:
 *     summary: Listar peças com filtro por nome/código
 *     tags: [Peças]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: busca
 *         schema: { type: string }
 *       - in: query
 *         name: ativas
 *         schema: { type: boolean }
 *       - in: query
 *         name: pagina
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limite
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Lista de peças
 */
router.get('/', autenticar, ctrl.listar.bind(ctrl));
router.get('/:id', autenticar, validarId, ctrl.buscarPorId.bind(ctrl));

/**
 * @swagger
 * /api/pecas:
 *   post:
 *     summary: Cadastrar peça
 *     tags: [Peças]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PecaInput'
 *     responses:
 *       201:
 *         description: Peça criada
 */
router.post('/', autenticar, validarPeca, ctrl.criar.bind(ctrl));
router.put('/:id', autenticar, autorizar('admin'), validarId, ctrl.atualizar.bind(ctrl));
router.patch('/:id', autenticar, autorizar('admin'), validarId, ctrl.atualizar.bind(ctrl));

/**
 * @swagger
 * /api/pecas/{id}/estoque:
 *   patch:
 *     summary: Ajustar estoque da peça (positivo = entrada, negativo = saída)
 *     tags: [Peças]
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
 *             type: object
 *             required: [quantidade]
 *             properties:
 *               quantidade:
 *                 type: integer
 *                 description: Positivo para entrada, negativo para saída
 *                 example: 10
 *     responses:
 *       200:
 *         description: Estoque ajustado
 */
router.patch('/:id/estoque', autenticar, validarId,
  body('quantidade').isInt().withMessage('Quantidade deve ser inteiro'),
  validar,
  ctrl.ajustarEstoque.bind(ctrl)
);
router.delete('/:id', autenticar, autorizar('admin'), validarId, ctrl.remover.bind(ctrl));

module.exports = router;
