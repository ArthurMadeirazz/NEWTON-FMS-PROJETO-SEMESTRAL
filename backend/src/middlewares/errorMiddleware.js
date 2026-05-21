const ApiError = require('../utils/ApiError');

/**
 * Middleware global de tratamento de erros.
 * SRP: responsabilidade única — transformar erros em respostas HTTP padronizadas.
 */
const errorMiddleware = (err, req, res, next) => {
  // Erro operacional esperado
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.errors.length > 0 && { errors: err.errors }),
    });
  }

  // Erros do Mongoose — Validação
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      campo: e.path,
      mensagem: e.message,
    }));
    return res.status(400).json({
      status: 'error',
      message: 'Erro de validação',
      errors,
    });
  }

  // Mongoose — Duplicate key
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      status: 'error',
      message: `Valor duplicado no campo: ${campo}`,
    });
  }

  // Mongoose — CastError (ID inválido)
  if (err.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: `ID inválido: ${err.value}`,
    });
  }

  // Erro desconhecido — não expor detalhes em produção
  console.error('❌ Erro não tratado:', err);
  return res.status(500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production'
      ? 'Erro interno do servidor'
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

module.exports = errorMiddleware;
