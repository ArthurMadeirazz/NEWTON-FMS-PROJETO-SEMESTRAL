const motorRepository = require('../repositories/motorRepository');
const veiculoRepository = require('../repositories/veiculoRepository');
const ApiError = require('../utils/ApiError');

class MotorService {
  async listar({ pagina, limite }) {
    return motorRepository.findAll({
      pagina,
      limite,
      populate: [{ path: 'veiculo', select: 'placa marca modelo ano', populate: { path: 'cliente', select: 'nome' } }],
    });
  }

  async buscarPorId(id) {
    const motor = await motorRepository.findById(id, [
      { path: 'veiculo', populate: [{ path: 'cliente', select: 'nome cpfCnpj' }] },
    ]);
    if (!motor) throw ApiError.notFound('Motor não encontrado');
    return motor;
  }

  async criar(dados) {
    const veiculo = await veiculoRepository.findById(dados.veiculo);
    if (!veiculo) throw ApiError.notFound('Veículo não encontrado');

    const motorExistente = await motorRepository.findByVeiculo(dados.veiculo);
    if (motorExistente) throw ApiError.conflict('Este veículo já possui um motor cadastrado');

    return motorRepository.create(dados);
  }

  async atualizar(id, dados) {
    const motor = await motorRepository.updateById(id, dados);
    if (!motor) throw ApiError.notFound('Motor não encontrado');
    return motor;
  }

  async remover(id) {
    const motor = await motorRepository.findById(id);
    if (!motor) throw ApiError.notFound('Motor não encontrado');
    await motorRepository.deleteById(id);
  }
}

module.exports = new MotorService();
