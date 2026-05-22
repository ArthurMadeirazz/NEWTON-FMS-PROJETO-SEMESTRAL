const ordemServicoService = require('../services/ordemServicoService');
const { success, created, paginated, noContent } = require('../utils/responseHelper');
const { getPaginationParams } = require('../utils/validators');

class OrdemServicoController {
  async listar(req, res, next) {
    try {
      const { pagina, limite } = getPaginationParams(req.query);
      const { status, cliente, prioridade } = req.query;
      const { data, total } = await ordemServicoService.listar({ pagina, limite, status, cliente, prioridade });
      return paginated(res, data, total, pagina, limite);
    } catch (err) { next(err); }
  }

  async buscarPorId(req, res, next) {
    try { return success(res, await ordemServicoService.buscarPorId(req.params.id)); }
    catch (err) { next(err); }
  }

  async criar(req, res, next) {
    try {
      const os = await ordemServicoService.criar(req.body, req.usuario._id);
      return created(res, os, 'Ordem de serviço criada');
    } catch (err) { next(err); }
  }

  async atualizar(req, res, next) {
    try { return success(res, await ordemServicoService.atualizar(req.params.id, req.body)); }
    catch (err) { next(err); }
  }

  async atualizarStatus(req, res, next) {
    try {
      const os = await ordemServicoService.atualizarStatus(req.params.id, req.body.status);
      return success(res, os, `Status atualizado para "${req.body.status}"`);
    } catch (err) { next(err); }
  }

  async atualizarEtapa(req, res, next) {
    try {
      const os = await ordemServicoService.atualizarEtapa(
        req.params.id,
        req.params.etapaId,
        req.body
      );
      return success(res, os, 'Etapa atualizada');
    } catch (err) { next(err); }
  }

  async adicionarPeca(req, res, next) {
    try {
      const os = await ordemServicoService.adicionarPeca(req.params.id, req.body);
      return success(res, os, 'Peça adicionada à OS');
    } catch (err) { next(err); }
  }

  async remover(req, res, next) {
    try { await ordemServicoService.remover(req.params.id); return noContent(res); }
    catch (err) { next(err); }
  }

  async estatisticas(req, res, next) {
    try { return success(res, await ordemServicoService.estatisticas()); }
    catch (err) { next(err); }
  }
}

module.exports = new OrdemServicoController();
