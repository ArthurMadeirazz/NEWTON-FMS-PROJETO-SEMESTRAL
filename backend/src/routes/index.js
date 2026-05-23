const router = require('express').Router();

router.use('/clientes',       require('./clienteRoutes'));
router.use('/veiculos',       require('./veiculoRoutes'));
router.use('/motores',        require('./motorRoutes'));
router.use('/pecas',          require('./pecaRoutes'));
router.use('/ordens-servico', require('./ordemServicoRoutes'));
router.use('/usuarios',       require('./usuarioRoutes'));

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
