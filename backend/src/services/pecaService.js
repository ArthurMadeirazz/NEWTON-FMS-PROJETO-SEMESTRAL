const pecaRepository = require('../repositories/pecaRepository');
const ApiError = require('../utils/ApiError');

class PecaService {
  async listar({ pagina, limite, busca, apenasAtivas }) {
    const filter = {};
    if (apenasAtivas) filter.ativo = true;
    if (busca) {
      filter.$or = [
        { nome:    { $regex: busca, $options: 'i' } },
        { codigo:  { $regex: busca, $options: 'i' } },
        { fabricante: { $regex: busca, $options: 'i' } },
      ];
    }
    return pecaRepository.findAll({ filter, pagina, limite, sort: { nome: 1 } });
  }

  async buscarPorId(id) {
    const peca = await pecaRepository.findById(id);
    if (!peca) throw ApiError.notFound('Peça não encontrada');
    return peca;
  }

  async criar(dados) {
    const existente = await pecaRepository.findByCodigo(dados.codigo);
    if (existente) throw ApiError.conflict(`Código ${dados.codigo} já cadastrado`);
    return pecaRepository.create(dados);
  }

  async atualizar(id, dados) {
    if (dados.codigo) {
      const existente = await pecaRepository.findByCodigo(dados.codigo);
      if (existente && existente._id.toString() !== id) {
        throw ApiError.conflict(`Código ${dados.codigo} já pertence a outra peça`);
      }
    }
    const peca = await pecaRepository.updateById(id, dados);
    if (!peca) throw ApiError.notFound('Peça não encontrada');
    return peca;
  }

  async remover(id) {
    const peca = await pecaRepository.findById(id);
    if (!peca) throw ApiError.notFound('Peça não encontrada');
    await pecaRepository.deleteById(id);
  }

  async ajustarEstoque(id, quantidade) {
    const peca = await pecaRepository.findById(id);
    if (!peca) throw ApiError.notFound('Peça não encontrada');
    const novoEstoque = peca.estoque + quantidade;
    if (novoEstoque < 0) throw ApiError.badRequest('Estoque insuficiente');
    return pecaRepository.updateById(id, { estoque: novoEstoque });
  }
}

module.exports = new PecaService();
