/**
 * ClienteService — lógica de negócio para clientes.
 * SRP: cada método tem responsabilidade única.
 * DIP: depende da abstração clienteRepository, não do modelo diretamente.
 */
const clienteRepository = require('../repositories/clienteRepository');
const ApiError = require('../utils/ApiError');

class ClienteService {
  async listar({ pagina, limite, busca }) {
    const filter = {};
    if (busca) {
      filter.$or = [
        { nome:    { $regex: busca, $options: 'i' } },
        { cpfCnpj:{ $regex: busca, $options: 'i' } },
        { email:  { $regex: busca, $options: 'i' } },
      ];
    }
    return clienteRepository.findAll({ filter, pagina, limite });
  }

  async buscarPorId(id) {
    const cliente = await clienteRepository.findComVeiculos(id);
    if (!cliente) throw ApiError.notFound('Cliente não encontrado');
    return cliente;
  }

  async criar(dados) {
    const existente = await clienteRepository.findByCpfCnpj(dados.cpfCnpj);
    if (existente) throw ApiError.conflict(`CPF/CNPJ ${dados.cpfCnpj} já cadastrado`);
    return clienteRepository.create(dados);
  }

  async atualizar(id, dados) {
    // Evita duplicidade de CPF/CNPJ ao atualizar
    if (dados.cpfCnpj) {
      const existente = await clienteRepository.findByCpfCnpj(dados.cpfCnpj);
      if (existente && existente._id.toString() !== id) {
        throw ApiError.conflict(`CPF/CNPJ ${dados.cpfCnpj} já pertence a outro cliente`);
      }
    }
    const cliente = await clienteRepository.updateById(id, dados);
    if (!cliente) throw ApiError.notFound('Cliente não encontrado');
    return cliente;
  }

  async remover(id) {
    const cliente = await clienteRepository.findById(id);
    if (!cliente) throw ApiError.notFound('Cliente não encontrado');
    await clienteRepository.deleteById(id);
  }

  async ativarDesativar(id) {
    const cliente = await clienteRepository.findById(id);
    if (!cliente) throw ApiError.notFound('Cliente não encontrado');
    return clienteRepository.updateById(id, { ativo: !cliente.ativo });
  }
}

module.exports = new ClienteService();
