const router = require('express').Router();
const ctrl   = require('../controllers/motorController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { validarMotor, validarId } = require('../middlewares/validationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Motores
 *   description: Cadastro de motores vinculados a veículos
 */

/**
 * @swagger
 * /api/motores:
 *   get:
 *     summary: Listar motores
 *     tags: [Motores]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de motores
 */
router.get('/', autenticar, ctrl.listar.bind(ctrl));

/**
 * @swagger
 * /api/motores/{id}:
 *   get:
 *     summary: Buscar motor por ID
 *     tags: [Motores]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Motor encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Motor'
 */
router.get('/:id', autenticar, validarId, ctrl.buscarPorId.bind(ctrl));

/**
 * @swagger
 * /api/motores:
 *   post:
 *     summary: Cadastrar motor (1 por veículo)
 *     tags: [Motores]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MotorInput'
 *     responses:
 *       201:
 *         description: Motor criado
 *       409:
 *         description: Veículo já possui motor
 */
router.post('/', autenticar, validarMotor, ctrl.criar.bind(ctrl));
router.put('/:id', autenticar, validarId, ctrl.atualizar.bind(ctrl));
router.patch('/:id', autenticar, validarId, ctrl.atualizar.bind(ctrl));
router.delete('/:id', autenticar, autorizar('admin'), validarId, ctrl.remover.bind(ctrl));

module.exports = router;
