// ─────────────────────────────────────────────────────────────────────────────
// veiculoController.js
// ─────────────────────────────────────────────────────────────────────────────
const veiculoService = require('../services/veiculoService');
const { success, created, paginated, noContent } = require('../utils/responseHelper');
const { getPaginationParams } = require('../utils/validators');

class VeiculoController {
  async listar(req, res, next) {
    try {
      const { pagina, limite } = getPaginationParams(req.query);
      const { data, total } = await veiculoService.listar({ pagina, limite, clienteId: req.query.cliente });
      return paginated(res, data, total, pagina, limite);
    } catch (err) { next(err); }
  }
  async buscarPorId(req, res, next) {
    try { return success(res, await veiculoService.buscarPorId(req.params.id)); }
    catch (err) { next(err); }
  }
  async criar(req, res, next) {
    try { return created(res, await veiculoService.criar(req.body)); }
    catch (err) { next(err); }
  }
  async atualizar(req, res, next) {
    try { return success(res, await veiculoService.atualizar(req.params.id, req.body)); }
    catch (err) { next(err); }
  }
  async remover(req, res, next) {
    try { await veiculoService.remover(req.params.id); return noContent(res); }
    catch (err) { next(err); }
  }
}

module.exports = { veiculoController: new VeiculoController() };
