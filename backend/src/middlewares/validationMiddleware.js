const { validationResult, body, param } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Executa as validações e retorna 400 se houver erros.
 */
const validar = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(e => ({ campo: e.path, mensagem: e.msg }));
    return next(ApiError.badRequest('Dados de entrada inválidos', formatted));
  }
  next();
};

// ── Validações de Cliente ─────────────────────────────────────────────────────
const validarCliente = [
  body('nome').notEmpty().withMessage('Nome é obrigatório').isLength({ min: 2 }),
  body('cpfCnpj').notEmpty().withMessage('CPF/CNPJ é obrigatório'),
  body('telefone').notEmpty().withMessage('Telefone é obrigatório'),
  body('email').optional().isEmail().withMessage('E-mail inválido'),
  validar,
];

// ── Validações de Veículo ─────────────────────────────────────────────────────
const validarVeiculo = [
  body('placa').notEmpty().withMessage('Placa é obrigatória'),
  body('marca').notEmpty().withMessage('Marca é obrigatória'),
  body('modelo').notEmpty().withMessage('Modelo é obrigatório'),
  body('ano').isInt({ min: 1900 }).withMessage('Ano inválido'),
  body('cliente').notEmpty().withMessage('Cliente é obrigatório').isMongoId().withMessage('ID de cliente inválido'),
  validar,
];

// ── Validações de Motor ───────────────────────────────────────────────────────
const validarMotor = [
  body('codigo').notEmpty().withMessage('Código é obrigatório'),
  body('tipo').isIn(['gasolina','diesel','flex','elétrico','híbrido']).withMessage('Tipo inválido'),
  body('cilindradas').isFloat({ min: 0 }).withMessage('Cilindradas inválidas'),
  body('veiculo').notEmpty().isMongoId().withMessage('ID de veículo inválido'),
  validar,
];

// ── Validações de Peça ────────────────────────────────────────────────────────
const validarPeca = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('codigo').notEmpty().withMessage('Código é obrigatório'),
  body('precoUnitario').isFloat({ min: 0 }).withMessage('Preço inválido'),
  validar,
];

// ── Validações de Ordem de Serviço ────────────────────────────────────────────
const validarOrdemServico = [
  body('cliente').notEmpty().isMongoId().withMessage('ID de cliente inválido'),
  body('veiculo').notEmpty().isMongoId().withMessage('ID de veículo inválido'),
  body('prioridade').optional().isIn(['baixa','normal','alta','urgente']),
  validar,
];

// ── Validações de Usuário ─────────────────────────────────────────────────────
const validarRegistro = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('email').isEmail().withMessage('E-mail inválido'),
  body('senha').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  body('perfil').optional().isIn(['admin','funcionario']).withMessage('Perfil inválido'),
  validar,
];

const validarLogin = [
  body('email').isEmail().withMessage('E-mail inválido'),
  body('senha').notEmpty().withMessage('Senha é obrigatória'),
  validar,
];

// ── Validação de ID MongoDB na rota ──────────────────────────────────────────
const validarId = [
  param('id').isMongoId().withMessage('ID inválido'),
  validar,
];

module.exports = {
  validar,
  validarCliente,
  validarVeiculo,
  validarMotor,
  validarPeca,
  validarOrdemServico,
  validarRegistro,
  validarLogin,
  validarId,
};
