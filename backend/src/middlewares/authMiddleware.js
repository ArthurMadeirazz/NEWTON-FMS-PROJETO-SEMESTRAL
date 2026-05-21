const jwt     = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const usuarioRepository = require('../repositories/usuarioRepository');

/**
 * Middleware de autenticação JWT.
 * SRP: responsabilidade única — verificar e decodificar o token.
 */
const autenticar = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Token de autenticação não fornecido');
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const usuario = await usuarioRepository.findById(decoded.id);
    if (!usuario || !usuario.ativo) {
      throw ApiError.unauthorized('Usuário não encontrado ou desativado');
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') return next(ApiError.unauthorized('Token inválido'));
    if (error.name === 'TokenExpiredError') return next(ApiError.unauthorized('Token expirado'));
    next(error);
  }
};

/**
 * Middleware de autorização por perfil (RBAC).
 * OCP: aberto para extensão — basta chamar autorizar('admin') ou autorizar('admin','supervisor').
 * @param {...string} perfis - Perfis permitidos
 */
const autorizar = (...perfis) => (req, res, next) => {
  if (!req.usuario) return next(ApiError.unauthorized());
  if (!perfis.includes(req.usuario.perfil)) {
    return next(ApiError.forbidden(
      `Acesso negado. Necessário: ${perfis.join(' ou ')}. Seu perfil: ${req.usuario.perfil}`
    ));
  }
  next();
};

module.exports = { autenticar, autorizar };
