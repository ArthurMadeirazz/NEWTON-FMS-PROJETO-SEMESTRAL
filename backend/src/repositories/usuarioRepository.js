const BaseRepository = require('./BaseRepository');
const Usuario = require('../models/Usuario');

class UsuarioRepository extends BaseRepository {
  constructor() {
    super(Usuario);
  }

  async findByEmail(email, comSenha = false) {
    const query = this.model.findOne({ email: email.toLowerCase() });
    if (comSenha) query.select('+senha');
    return query.exec();
  }
}

module.exports = new UsuarioRepository();
