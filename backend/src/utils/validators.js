const mongoose = require('mongoose');

/**
 * Verifica se uma string é um ObjectId válido do MongoDB.
 * @param {string} id
 * @returns {boolean}
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Extrai parâmetros de paginação da query string.
 * @param {object} query - req.query
 * @returns {{ pagina: number, limite: number, skip: number }}
 */
const getPaginationParams = (query) => {
  const pagina = Math.max(1, parseInt(query.pagina) || 1);
  const limite = Math.min(100, Math.max(1, parseInt(query.limite) || 10));
  const skip   = (pagina - 1) * limite;
  return { pagina, limite, skip };
};

module.exports = { isValidObjectId, getPaginationParams };
