const router = require('express').Router();
const ctrl   = require('../controllers/ordemServicoController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { validarOrdemServico, validarId } = require('../middlewares/validationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Ordens de Serviço
 *   description: Gerenciamento das ordens de serviço (OS)
 */

/**
 * @swagger
 * /api/ordens-servico:
 *   get:
 *     summary: Listar ordens de serviço com filtros e paginação
 *     tags: [Ordens de Serviço]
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
 *         name: status
 *         schema:
 *           type: string
 *           enum: [aberta, em_andamento, aguardando_peca, concluida, entregue, cancelada]
 *       - in: query
 *         name: cliente
 *         schema: { type: string }
 *         description: ID do cliente para filtrar
 *       - in: query
 *         name: prioridade
 *         schema:
 *           type: string
 *           enum: [baixa, normal, alta, urgente]
 *     responses:
 *       200:
 *         description: Lista paginada de OS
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
 *                         $ref: '#/components/schemas/OrdemServico'
 */
router.get('/', autenticar, ctrl.listar.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/estatisticas:
 *   get:
 *     summary: Estatísticas de OS por status
 *     tags: [Ordens de Serviço]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Totais por status
 *         content:
 *           application/json:
 *             example:
 *               status: success
 *               data:
 *                 - _id: aberta
 *                   total: 5
 *                   valorTotal: 12000
 *                 - _id: concluida
 *                   total: 23
 *                   valorTotal: 89500
 */
router.get('/estatisticas', autenticar, ctrl.estatisticas.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/{id}:
 *   get:
 *     summary: Buscar OS por ID (dados completos com cliente, veículo e peças)
 *     tags: [Ordens de Serviço]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: OS encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrdemServico'
 *       404:
 *         description: OS não encontrada
 */
router.get('/:id', autenticar, validarId, ctrl.buscarPorId.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico:
 *   post:
 *     summary: Criar nova OS (etapas criadas automaticamente)
 *     tags: [Ordens de Serviço]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OrdemServicoInput'
 *           example:
 *             cliente: "64a1b2c3d4e5f6789abc0001"
 *             veiculo: "64a1b2c3d4e5f6789abc0002"
 *             descricao: "Retífica completa - motor consumindo óleo"
 *             prioridade: "alta"
 *             previsaoEntrega: "2025-02-15"
 *     responses:
 *       201:
 *         description: OS criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Sucesso'
 *       400:
 *         description: Dados inválidos ou veículo não pertence ao cliente
 *       404:
 *         description: Cliente ou veículo não encontrado
 */
router.post('/', autenticar, validarOrdemServico, ctrl.criar.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/{id}:
 *   put:
 *     summary: Atualizar OS (não permite editar OS entregue ou cancelada)
 *     tags: [Ordens de Serviço]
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
 *             $ref: '#/components/schemas/OrdemServicoInput'
 *     responses:
 *       200:
 *         description: OS atualizada
 */
router.put('/:id', autenticar, validarId, ctrl.atualizar.bind(ctrl));
router.patch('/:id', autenticar, validarId, ctrl.atualizar.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/{id}/status:
 *   patch:
 *     summary: Atualizar status da OS (com validação de transição)
 *     tags: [Ordens de Serviço]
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [em_andamento, aguardando_peca, concluida, entregue, cancelada]
 *     responses:
 *       200:
 *         description: Status atualizado
 *       400:
 *         description: Transição de status inválida
 */
router.patch('/:id/status', autenticar, validarId, ctrl.atualizarStatus.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/{id}/etapas/{etapaId}:
 *   patch:
 *     summary: Atualizar etapa da retífica
 *     tags: [Ordens de Serviço]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: etapaId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pendente, em_andamento, concluida, pulada]
 *               tecnico:
 *                 type: string
 *               observacao:
 *                 type: string
 *     responses:
 *       200:
 *         description: Etapa atualizada
 */
router.patch('/:id/etapas/:etapaId', autenticar, validarId, ctrl.atualizarEtapa.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/{id}/pecas:
 *   post:
 *     summary: Adicionar peça à OS (desconta do estoque)
 *     tags: [Ordens de Serviço]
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
 *             required: [pecaId, quantidade]
 *             properties:
 *               pecaId:
 *                 type: string
 *               quantidade:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Peça adicionada
 *       400:
 *         description: Estoque insuficiente
 */
router.post('/:id/pecas', autenticar, validarId, ctrl.adicionarPeca.bind(ctrl));

/**
 * @swagger
 * /api/ordens-servico/{id}:
 *   delete:
 *     summary: Remover OS (apenas admin; somente OS abertas ou canceladas)
 *     tags: [Ordens de Serviço]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: OS removida
 *       400:
 *         description: OS não pode ser excluída no status atual
 *       403:
 *         description: Acesso negado
 */
router.delete('/:id', autenticar, autorizar('admin'), validarId, ctrl.remover.bind(ctrl));

module.exports = router;
