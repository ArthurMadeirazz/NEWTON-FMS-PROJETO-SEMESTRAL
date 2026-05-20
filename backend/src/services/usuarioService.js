const jwt     = require('jsonwebtoken');
const usuarioRepository = require('../repositories/usuarioRepository');
const ApiError = require('../utils/ApiError');

class UsuarioService {
  _gerarToken(usuario) {
    return jwt.sign(
      { id: usuario._id, email: usuario.email, perfil: usuario.perfil },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }

  async registrar(dados) {
    const existe = await usuarioRepository.findByEmail(dados.email);
    if (existe) throw ApiError.conflict('E-mail já cadastrado');

    const usuario = await usuarioRepository.create(dados);
    const token   = this._gerarToken(usuario);
    return { usuario, token };
  }

  async login(email, senha) {
    const usuario = await usuarioRepository.findByEmail(email, true);
    if (!usuario) throw ApiError.unauthorized('Credenciais inválidas');
    if (!usuario.ativo) throw ApiError.unauthorized('Usuário desativado');

    const senhaOk = await usuario.compararSenha(senha);
    if (!senhaOk) throw ApiError.unauthorized('Credenciais inválidas');

    const token = this._gerarToken(usuario);
    return { usuario, token };
  }

  async listar({ pagina, limite }) {
    return usuarioRepository.findAll({ pagina, limite });
  }

  async buscarPorId(id) {
    const usuario = await usuarioRepository.findById(id);
    if (!usuario) throw ApiError.notFound('Usuário não encontrado');
    return usuario;
  }

  async atualizar(id, dados) {
    // Impede alteração de senha por esta rota
    delete dados.senha;
    const usuario = await usuarioRepository.updateById(id, dados);
    if (!usuario) throw ApiError.notFound('Usuário não encontrado');
    return usuario;
  }

  async remover(id, solicitanteId) {
    if (id === solicitanteId) throw ApiError.badRequest('Não é possível excluir o próprio usuário');
    const usuario = await usuarioRepository.findById(id);
    if (!usuario) throw ApiError.notFound('Usuário não encontrado');
    await usuarioRepository.deleteById(id);
  }
}

module.exports = new UsuarioService();
