const BaseRepository = require('./BaseRepository');
const Veiculo = require('../models/Veiculo');

class VeiculoRepository extends BaseRepository {
  constructor() {
    super(Veiculo);
  }

  async findByCliente(clienteId) {
    return this.model.find({ cliente: clienteId }).populate('motor');
  }

  async findByPlaca(placa) {
    return this.findOne({ placa: placa.toUpperCase() });
  }

  async findComDetalhes(id) {
    return this.model.findById(id)
      .populate('cliente', 'nome cpfCnpj telefone email')
      .populate('motor');
  }
}

module.exports = new VeiculoRepository();
