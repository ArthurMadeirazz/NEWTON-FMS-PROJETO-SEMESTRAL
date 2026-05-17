/**
 * Classe de erro customizado para a API.
 * Princípio SOLID aplicado: SRP (Single Responsibility Principle)
 * — responsabilidade única: representar erros HTTP de forma padronizada.
 */
class ApiError extends Error {
  /**
   * @param {string} message - Mensagem de erro legível
   * @param {number} statusCode - Código HTTP
   * @param {Array}  errors - Lista de erros de validação (opcional)
   */
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg, errors = []) {
    return new ApiError(msg, 400, errors);
  }

  static unauthorized(msg = 'Não autorizado') {
    return new ApiError(msg, 401);
  }

  static forbidden(msg = 'Acesso negado') {
    return new ApiError(msg, 403);
  }

  static notFound(msg = 'Recurso não encontrado') {
    return new ApiError(msg, 404);
  }

  static conflict(msg = 'Conflito de dados') {
    return new ApiError(msg, 409);
  }

  static internal(msg = 'Erro interno do servidor') {
    return new ApiError(msg, 500);
  }
}

module.exports = ApiError;
