const clienteService = require('../services/clienteService');
const { success, created, paginated, noContent } = require('../utils/responseHelper');
const { getPaginationParams } = require('../utils/validators');

/**
 * ClienteController — SRP: apenas orquestra req/res, delega lógica ao Service.
 */
class ClienteController {
  async listar(req, res, next) {
    try {
      const { pagina, limite } = getPaginationParams(req.query);
      const { busca } = req.query;
      const { data, total } = await clienteService.listar({ pagina, limite, busca });
      return paginated(res, data, total, pagina, limite);
    } catch (err) { next(err); }
  }

  async buscarPorId(req, res, next) {
    try {
      const cliente = await clienteService.buscarPorId(req.params.id);
      return success(res, cliente);
    } catch (err) { next(err); }
  }

  async criar(req, res, next) {
    try {
      const cliente = await clienteService.criar(req.body);
      return created(res, cliente, 'Cliente cadastrado com sucesso');
    } catch (err) { next(err); }
  }

  async atualizar(req, res, next) {
    try {
      const cliente = await clienteService.atualizar(req.params.id, req.body);
      return success(res, cliente, 'Cliente atualizado com sucesso');
    } catch (err) { next(err); }
  }

  async remover(req, res, next) {
    try {
      await clienteService.remover(req.params.id);
      return noContent(res);
    } catch (err) { next(err); }
  }

  async ativarDesativar(req, res, next) {
    try {
      const cliente = await clienteService.ativarDesativar(req.params.id);
      return success(res, cliente, `Cliente ${cliente.ativo ? 'ativado' : 'desativado'}`);
    } catch (err) { next(err); }
  }
}

module.exports = new ClienteController();
