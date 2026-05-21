/**
 * OrdemServicoService — lógica de negócio das Ordens de Serviço.
 * SRP: cada método tem responsabilidade única.
 * OCP: novos comportamentos via subclasse ou composição sem alterar este arquivo.
 * DIP: depende dos repositórios (abstrações), não dos models diretamente.
 */
const ordemServicoRepository = require('../repositories/ordemServicoRepository');
const clienteRepository      = require('../repositories/clienteRepository');
const veiculoRepository      = require('../repositories/veiculoRepository');
const pecaRepository         = require('../repositories/pecaRepository');
const ApiError               = require('../utils/ApiError');

const ETAPAS_PADRAO = [
  'Recepção e diagnóstico',
  'Desmontagem',
  'Limpeza e inspeção',
  'Retífica de bloco',
  'Retífica de cabeçote',
  'Substituição de peças',
  'Montagem',
  'Teste de bancada',
  'Instalação no veículo',
  'Teste final',
  'Entrega',
];

class OrdemServicoService {
  // ── Listagem ────────────────────────────────────────────────────────────────
  async listar({ pagina, limite, status, cliente, prioridade }) {
    return ordemServicoRepository.findAllPaginated({ pagina, limite, status, cliente, prioridade });
  }

  // ── Busca por ID ────────────────────────────────────────────────────────────
  async buscarPorId(id) {
    const os = await ordemServicoRepository.findComDetalhes(id);
    if (!os) throw ApiError.notFound('Ordem de serviço não encontrada');
    return os;
  }

  // ── Busca por número ────────────────────────────────────────────────────────
  async buscarPorNumero(numero) {
    const os = await ordemServicoRepository.findByNumero(numero);
    if (!os) throw ApiError.notFound(`OS ${numero} não encontrada`);
    return os;
  }

  // ── Criação ────────────────────────────────────────────────────────────────
  async criar(dados, usuarioId) {
    await this._validarClienteVeiculo(dados.cliente, dados.veiculo);

    const novaOS = {
      ...dados,
      criadoPor: usuarioId,
      etapas: ETAPAS_PADRAO.map(nome => ({ nome, status: 'pendente' })),
    };

    return ordemServicoRepository.create(novaOS);
  }

  // ── Atualização ────────────────────────────────────────────────────────────
  async atualizar(id, dados) {
    const os = await ordemServicoRepository.findById(id);
    if (!os) throw ApiError.notFound('Ordem de serviço não encontrada');

    if (['entregue', 'cancelada'].includes(os.status)) {
      throw ApiError.badRequest(`OS com status "${os.status}" não pode ser editada`);
    }

    return ordemServicoRepository.updateById(id, dados);
  }

  // ── Atualizar status ────────────────────────────────────────────────────────
  async atualizarStatus(id, novoStatus) {
    const os = await ordemServicoRepository.findById(id);
    if (!os) throw ApiError.notFound('Ordem de serviço não encontrada');

    this._validarTransicaoStatus(os.status, novoStatus);

    const update = { status: novoStatus };
    if (novoStatus === 'entregue') update.dataEntrega = new Date();

    return ordemServicoRepository.updateById(id, update);
  }

  // ── Atualizar etapa ────────────────────────────────────────────────────────
  async atualizarEtapa(osId, etapaId, dadosEtapa) {
    const os = await ordemServicoRepository.findById(osId);
    if (!os) throw ApiError.notFound('OS não encontrada');

    const etapa = os.etapas.id(etapaId);
    if (!etapa) throw ApiError.notFound('Etapa não encontrada');

    Object.assign(etapa, dadosEtapa);
    if (dadosEtapa.status === 'em_andamento' && !etapa.inicio) etapa.inicio = new Date();
    if (dadosEtapa.status === 'concluida'   && !etapa.fim)    etapa.fim    = new Date();

    // Atualiza status geral da OS
    const todasConcluidas = os.etapas.every(e => e.status === 'concluida');
    if (todasConcluidas) os.status = 'concluida';
    else if (os.etapas.some(e => e.status === 'em_andamento')) os.status = 'em_andamento';

    return os.save();
  }

  // ── Adicionar peça utilizada ───────────────────────────────────────────────
  async adicionarPeca(osId, { pecaId, quantidade }) {
    const [os, peca] = await Promise.all([
      ordemServicoRepository.findById(osId),
      pecaRepository.findById(pecaId),
    ]);

    if (!os)   throw ApiError.notFound('OS não encontrada');
    if (!peca) throw ApiError.notFound('Peça não encontrada');
    if (peca.estoque < quantidade) {
      throw ApiError.badRequest(`Estoque insuficiente. Disponível: ${peca.estoque}`);
    }

    os.pecasUtilizadas.push({
      peca: pecaId,
      quantidade,
      precoUnit: peca.precoUnitario,
    });

    await pecaRepository.decrementarEstoque(pecaId, quantidade);
    return os.save();
  }

  // ── Remover ────────────────────────────────────────────────────────────────
  async remover(id) {
    const os = await ordemServicoRepository.findById(id);
    if (!os) throw ApiError.notFound('Ordem de serviço não encontrada');
    if (!['aberta', 'cancelada'].includes(os.status)) {
      throw ApiError.badRequest('Apenas OSs abertas ou canceladas podem ser excluídas');
    }
    await ordemServicoRepository.deleteById(id);
  }

  // ── Estatísticas ───────────────────────────────────────────────────────────
  async estatisticas() {
    return ordemServicoRepository.estatisticas();
  }

  // ── Helpers privados ───────────────────────────────────────────────────────
  async _validarClienteVeiculo(clienteId, veiculoId) {
    const [cliente, veiculo] = await Promise.all([
      clienteRepository.findById(clienteId),
      veiculoRepository.findById(veiculoId),
    ]);
    if (!cliente) throw ApiError.notFound('Cliente não encontrado');
    if (!veiculo) throw ApiError.notFound('Veículo não encontrado');
    if (veiculo.cliente.toString() !== clienteId) {
      throw ApiError.badRequest('Veículo não pertence ao cliente informado');
    }
  }

  _validarTransicaoStatus(atual, novo) {
    const transicoes = {
      aberta:          ['em_andamento', 'cancelada'],
      em_andamento:    ['aguardando_peca', 'concluida', 'cancelada'],
      aguardando_peca: ['em_andamento', 'cancelada'],
      concluida:       ['entregue'],
      entregue:        [],
      cancelada:       [],
    };
    if (!transicoes[atual]?.includes(novo)) {
      throw ApiError.badRequest(
        `Transição inválida: "${atual}" → "${novo}". Permitido: ${transicoes[atual]?.join(', ') || 'nenhum'}`
      );
    }
  }
}

module.exports = new OrdemServicoService();
