const veiculoRepository = require('../repositories/veiculoRepository');
const clienteRepository = require('../repositories/clienteRepository');
const ApiError = require('../utils/ApiError');

class VeiculoService {
  async listar({ pagina, limite, clienteId }) {
    const filter = clienteId ? { cliente: clienteId } : {};
    return veiculoRepository.findAll({
      filter,
      pagina,
      limite,
      populate: [{ path: 'cliente', select: 'nome cpfCnpj telefone' }, 'motor'],
    });
  }

  async buscarPorId(id) {
    const veiculo = await veiculoRepository.findComDetalhes(id);
    if (!veiculo) throw ApiError.notFound('Veículo não encontrado');
    return veiculo;
  }

  async criar(dados) {
    const cliente = await clienteRepository.findById(dados.cliente);
    if (!cliente) throw ApiError.notFound('Cliente não encontrado');

    const placaExistente = await veiculoRepository.findByPlaca(dados.placa);
    if (placaExistente) throw ApiError.conflict(`Placa ${dados.placa} já cadastrada`);

    return veiculoRepository.create(dados);
  }

  async atualizar(id, dados) {
    if (dados.placa) {
      const existente = await veiculoRepository.findByPlaca(dados.placa);
      if (existente && existente._id.toString() !== id) {
        throw ApiError.conflict(`Placa ${dados.placa} já pertence a outro veículo`);
      }
    }
    const veiculo = await veiculoRepository.updateById(id, dados);
    if (!veiculo) throw ApiError.notFound('Veículo não encontrado');
    return veiculo;
  }

  async remover(id) {
    const veiculo = await veiculoRepository.findById(id);
    if (!veiculo) throw ApiError.notFound('Veículo não encontrado');
    await veiculoRepository.deleteById(id);
  }
}

module.exports = new VeiculoService();
