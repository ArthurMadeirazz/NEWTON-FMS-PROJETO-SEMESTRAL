const BaseRepository = require('./BaseRepository');
const Peca = require('../models/Peca');

class PecaRepository extends BaseRepository {
  constructor() {
    super(Peca);
  }

  async findAtivas() {
    return this.model.find({ ativo: true }).sort({ nome: 1 });
  }

  async findByCodigo(codigo) {
    return this.findOne({ codigo: codigo.toUpperCase() });
  }

  async decrementarEstoque(pecaId, quantidade) {
    return this.model.findByIdAndUpdate(
      pecaId,
      { $inc: { estoque: -quantidade } },
      { new: true }
    );
  }
}

module.exports = new PecaRepository();
