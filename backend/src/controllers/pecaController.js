const pecaService = require('../services/pecaService');
const { success, created, paginated, noContent } = require('../utils/responseHelper');
const { getPaginationParams } = require('../utils/validators');

class PecaController {
  async listar(req, res, next) {
    try {
      const { pagina, limite } = getPaginationParams(req.query);
      const { busca } = req.query;
      const apenasAtivas = req.query.ativas === 'true';
      const { data, total } = await pecaService.listar({ pagina, limite, busca, apenasAtivas });
      return paginated(res, data, total, pagina, limite);
    } catch (err) { next(err); }
  }
  async buscarPorId(req, res, next) {
    try { return success(res, await pecaService.buscarPorId(req.params.id)); }
    catch (err) { next(err); }
  }
  async criar(req, res, next) {
    try { return created(res, await pecaService.criar(req.body)); }
    catch (err) { next(err); }
  }
  async atualizar(req, res, next) {
    try { return success(res, await pecaService.atualizar(req.params.id, req.body)); }
    catch (err) { next(err); }
  }
  async remover(req, res, next) {
    try { await pecaService.remover(req.params.id); return noContent(res); }
    catch (err) { next(err); }
  }
  async ajustarEstoque(req, res, next) {
    try {
      const { quantidade } = req.body;
      const peca = await pecaService.ajustarEstoque(req.params.id, quantidade);
      return success(res, peca, 'Estoque ajustado');
    } catch (err) { next(err); }
  }
}

module.exports = new PecaController();
