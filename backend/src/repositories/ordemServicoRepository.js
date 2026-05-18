const BaseRepository = require('./BaseRepository');
const OrdemServico = require('../models/OrdemServico');

class OrdemServicoRepository extends BaseRepository {
  constructor() {
    super(OrdemServico);
  }

  async findComDetalhes(id) {
    return this.model.findById(id)
      .populate('cliente', 'nome cpfCnpj telefone email')
      .populate({
        path: 'veiculo',
        populate: { path: 'motor' },
      })
      .populate('pecasUtilizadas.peca', 'nome codigo')
      .populate('criadoPor', 'nome email');
  }

  async findByCliente(clienteId) {
    return this.model.find({ cliente: clienteId })
      .sort({ createdAt: -1 })
      .populate('veiculo', 'placa marca modelo');
  }

  async findByStatus(status) {
    return this.model.find({ status })
      .sort({ prioridade: -1, createdAt: -1 })
      .populate('cliente', 'nome telefone')
      .populate('veiculo', 'placa marca modelo');
  }

  async findByNumero(numero) {
    return this.model.findOne({ numero })
      .populate('cliente', 'nome cpfCnpj telefone')
      .populate('veiculo');
  }

  async findAllPaginated({ pagina = 1, limite = 10, status, cliente, prioridade } = {}) {
    const filter = {};
    if (status)    filter.status    = status;
    if (cliente)   filter.cliente   = cliente;
    if (prioridade)filter.prioridade= prioridade;

    const skip = (pagina - 1) * limite;
    const [data, total] = await Promise.all([
      this.model.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limite)
        .populate('cliente', 'nome cpfCnpj telefone')
        .populate('veiculo', 'placa marca modelo ano'),
      this.model.countDocuments(filter),
    ]);
    return { data, total };
  }

  async estatisticas() {
    return this.model.aggregate([
      {
        $group: {
          _id: '$status',
          total: { $sum: 1 },
          valorTotal: { $sum: '$valorTotal' },
        },
      },
    ]);
  }
}

module.exports = new OrdemServicoRepository();
