const usuarioService = require('../services/usuarioService');
const { success, created, paginated, noContent } = require('../utils/responseHelper');
const { getPaginationParams } = require('../utils/validators');

class UsuarioController {
  async registrar(req, res, next) {
    try {
      const { usuario, token } = await usuarioService.registrar(req.body);
      return created(res, { usuario, token }, 'Usuário registrado com sucesso');
    } catch (err) { next(err); }
  }

  async login(req, res, next) {
    try {
      const { usuario, token } = await usuarioService.login(req.body.email, req.body.senha);
      return success(res, { usuario, token }, 'Login realizado com sucesso');
    } catch (err) { next(err); }
  }

  async perfil(req, res, next) {
    try { return success(res, req.usuario); }
    catch (err) { next(err); }
  }

  async listar(req, res, next) {
    try {
      const { pagina, limite } = getPaginationParams(req.query);
      const { data, total } = await usuarioService.listar({ pagina, limite });
      return paginated(res, data, total, pagina, limite);
    } catch (err) { next(err); }
  }

  async buscarPorId(req, res, next) {
    try { return success(res, await usuarioService.buscarPorId(req.params.id)); }
    catch (err) { next(err); }
  }

  async atualizar(req, res, next) {
    try { return success(res, await usuarioService.atualizar(req.params.id, req.body)); }
    catch (err) { next(err); }
  }

  async remover(req, res, next) {
    try {
      await usuarioService.remover(req.params.id, req.usuario._id.toString());
      return noContent(res);
    } catch (err) { next(err); }
  }
}

module.exports = new UsuarioController();
