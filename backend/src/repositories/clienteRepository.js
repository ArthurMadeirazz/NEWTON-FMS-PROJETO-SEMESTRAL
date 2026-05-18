const BaseRepository = require('./BaseRepository');
const Cliente = require('../models/Cliente');

class ClienteRepository extends BaseRepository {
  constructor() {
    super(Cliente);
  }

  async findByNomeOuCpf(termo) {
    return this.model.find({
      $or: [
        { nome:    { $regex: termo, $options: 'i' } },
        { cpfCnpj:{ $regex: termo, $options: 'i' } },
        { email:  { $regex: termo, $options: 'i' } },
      ],
    });
  }

  async findByCpfCnpj(cpfCnpj) {
    return this.findOne({ cpfCnpj });
  }

  async findComVeiculos(id) {
    return this.model.findById(id).populate({
      path: 'veiculos',
      populate: { path: 'motor' },
    });
  }
}

module.exports = new ClienteRepository();
