/**
 * Testes Unitários — OrdemServicoService
 * Cenários: 2 sucesso + 2 erro
 */

jest.mock('../src/repositories/ordemServicoRepository');
jest.mock('../src/repositories/clienteRepository');
jest.mock('../src/repositories/veiculoRepository');
jest.mock('../src/repositories/pecaRepository');

const ordemServicoService    = require('../src/services/ordemServicoService');
const ordemServicoRepository = require('../src/repositories/ordemServicoRepository');
const clienteRepository      = require('../src/repositories/clienteRepository');
const veiculoRepository      = require('../src/repositories/veiculoRepository');
const ApiError               = require('../src/utils/ApiError');

const mockCliente = { _id: 'cli001', nome: 'João da Silva' };
const mockVeiculo = { _id: 'vei001', placa: 'ABC-1234', cliente: 'cli001', toString: () => 'cli001' };
const mockOS = {
  _id: 'os001',
  numero: 'OS-2025-00001',
  cliente: 'cli001',
  veiculo: 'vei001',
  status: 'aberta',
  etapas: [],
};

describe('OrdemServicoService', () => {
  beforeEach(() => jest.clearAllMocks());

  // ── CENÁRIOS DE SUCESSO ───────────────────────────────────────────────────

  describe('criar() — sucesso', () => {
    it('deve criar OS com etapas padrão quando cliente e veículo são válidos', async () => {
      const dados = { cliente: 'cli001', veiculo: 'vei001', descricao: 'Retífica completa', prioridade: 'alta' };
      const osCriada = { ...mockOS, etapas: [{ nome: 'Recepção e diagnóstico', status: 'pendente' }] };

      clienteRepository.findById = jest.fn().mockResolvedValue(mockCliente);
      veiculoRepository.findById = jest.fn().mockResolvedValue({
        ...mockVeiculo,
        cliente: { toString: () => 'cli001' },
      });
      ordemServicoRepository.create = jest.fn().mockResolvedValue(osCriada);

      const resultado = await ordemServicoService.criar(dados, 'usr001');

      expect(clienteRepository.findById).toHaveBeenCalledWith('cli001');
      expect(veiculoRepository.findById).toHaveBeenCalledWith('vei001');
      expect(ordemServicoRepository.create).toHaveBeenCalled();
      expect(resultado.status).toBe('aberta');
    });
  });

  describe('buscarPorId() — sucesso', () => {
    it('deve retornar OS completa com populate quando ID válido', async () => {
      const osCompleta = {
        ...mockOS,
        cliente: { nome: 'João da Silva', cpfCnpj: '123.456.789-00' },
        veiculo: { placa: 'ABC-1234', marca: 'VW', modelo: 'Gol' },
        pecasUtilizadas: [],
      };

      ordemServicoRepository.findComDetalhes = jest.fn().mockResolvedValue(osCompleta);

      const resultado = await ordemServicoService.buscarPorId('os001');

      expect(ordemServicoRepository.findComDetalhes).toHaveBeenCalledWith('os001');
      expect(resultado.cliente.nome).toBe('João da Silva');
      expect(resultado.numero).toBe('OS-2025-00001');
    });
  });

  // ── CENÁRIOS DE ERRO ──────────────────────────────────────────────────────

  describe('criar() — erro', () => {
    it('deve lançar ApiError 404 quando cliente não existe', async () => {
      clienteRepository.findById = jest.fn().mockResolvedValue(null);
      veiculoRepository.findById = jest.fn().mockResolvedValue(mockVeiculo);

      const dados = { cliente: 'cli-inexistente', veiculo: 'vei001' };

      await expect(ordemServicoService.criar(dados, 'usr001'))
        .rejects
        .toMatchObject({ statusCode: 404, message: 'Cliente não encontrado' });

      expect(ordemServicoRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('buscarPorId() — erro', () => {
    it('deve lançar ApiError 404 quando OS não existe', async () => {
      ordemServicoRepository.findComDetalhes = jest.fn().mockResolvedValue(null);

      await expect(ordemServicoService.buscarPorId('os-inexistente-999'))
        .rejects
        .toMatchObject({ statusCode: 404, message: 'Ordem de serviço não encontrada' });
    });
  });

  // ── BÔNUS: transição de status ────────────────────────────────────────────

  describe('atualizarStatus() — transição inválida', () => {
    it('deve lançar ApiError 400 ao tentar transição inválida (entregue → em_andamento)', async () => {
      ordemServicoRepository.findById = jest.fn().mockResolvedValue({
        ...mockOS, status: 'entregue',
      });

      await expect(ordemServicoService.atualizarStatus('os001', 'em_andamento'))
        .rejects
        .toMatchObject({ statusCode: 400 });
    });
  });
});
