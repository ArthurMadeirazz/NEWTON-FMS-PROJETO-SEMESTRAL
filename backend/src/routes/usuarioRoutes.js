const router = require('express').Router();
const ctrl   = require('../controllers/usuarioController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { validarRegistro, validarLogin, validarId } = require('../middlewares/validationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Usuários
 *   description: Autenticação JWT e gerenciamento de usuários
 */

/**
 * @swagger
 * /api/usuarios/registro:
 *   post:
 *     summary: Registrar novo usuário
 *     tags: [Usuários]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UsuarioRegistro'
 *     responses:
 *       201:
 *         description: Usuário criado com token JWT
 *         content:
 *           application/json:
 *             example:
 *               status: success
 *               data:
 *                 usuario:
 *                   _id: "64a1b2c3d4e5f6789abc0010"
 *                   nome: Admin Sistema
 *                   email: admin@retifica.com
 *                   perfil: admin
 *                 token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       409:
 *         description: E-mail já cadastrado
 */
router.post('/registro', validarRegistro, ctrl.registrar.bind(ctrl));

/**
 * @swagger
 * /api/usuarios/login:
 *   post:
 *     summary: Login e obtenção de token JWT
 *     tags: [Usuários]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UsuarioLogin'
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *         content:
 *           application/json:
 *             example:
 *               status: success
 *               message: Login realizado com sucesso
 *               data:
 *                 usuario:
 *                   _id: "64a1b2c3d4e5f6789abc0010"
 *                   nome: Admin Sistema
 *                   email: admin@retifica.com
 *                   perfil: admin
 *                 token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       401:
 *         description: Credenciais inválidas
 */
router.post('/login', validarLogin, ctrl.login.bind(ctrl));

/**
 * @swagger
 * /api/usuarios/perfil:
 *   get:
 *     summary: Obter perfil do usuário autenticado
 *     tags: [Usuários]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil do usuário
 */
router.get('/perfil', autenticar, ctrl.perfil.bind(ctrl));

/**
 * @swagger
 * /api/usuarios:
 *   get:
 *     summary: Listar usuários (apenas admin)
 *     tags: [Usuários]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuários
 */
router.get('/', autenticar, autorizar('admin'), ctrl.listar.bind(ctrl));
router.get('/:id', autenticar, autorizar('admin'), validarId, ctrl.buscarPorId.bind(ctrl));
router.patch('/:id', autenticar, validarId, ctrl.atualizar.bind(ctrl));
router.delete('/:id', autenticar, autorizar('admin'), validarId, ctrl.remover.bind(ctrl));

module.exports = router;
