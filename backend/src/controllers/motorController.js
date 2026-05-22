const motorService = require('../services/motorService');
const { success, created, paginated, noContent } = require('../utils/responseHelper');
const { getPaginationParams } = require('../utils/validators');

class MotorController {
  async listar(req, res, next) {
    try {
      const { pagina, limite } = getPaginationParams(req.query);
      const { data, total } = await motorService.listar({ pagina, limite });
      return paginated(res, data, total, pagina, limite);
    } catch (err) { next(err); }
  }
  async buscarPorId(req, res, next) {
    try { return success(res, await motorService.buscarPorId(req.params.id)); }
    catch (err) { next(err); }
  }
  async criar(req, res, next) {
    try { return created(res, await motorService.criar(req.body)); }
    catch (err) { next(err); }
  }
  async atualizar(req, res, next) {
    try { return success(res, await motorService.atualizar(req.params.id, req.body)); }
    catch (err) { next(err); }
  }
  async remover(req, res, next) {
    try { await motorService.remover(req.params.id); return noContent(res); }
    catch (err) { next(err); }
  }
}

module.exports = new MotorController();
