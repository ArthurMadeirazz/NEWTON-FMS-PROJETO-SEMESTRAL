/**
 * Testes Unitários — ClienteService
 * Cenários: 2 sucesso + 2 erro
 */

// Mock do repositório (DIP facilita isso)
jest.mock('../src/repositories/clienteRepository', () => ({
  findAll:       jest.fn(),
  findById:      jest.fn(),
  findComVeiculos: jest.fn(),
  findByCpfCnpj: jest.fn(),
  create:        jest.fn(),
  updateById:    jest.fn(),
  deleteById:    jest.fn(),
}));

const clienteService    = require('../src/services/clienteService');
const clienteRepository = require('../src/repositories/clienteRepository');
const ApiError          = require('../src/utils/ApiError');

describe('ClienteService', () => {
  beforeEach(() => jest.clearAllMocks());

  // ── CENÁRIOS DE SUCESSO ───────────────────────────────────────────────────

  describe('criar() — sucesso', () => {
    it('deve criar cliente quando CPF/CNPJ não existe', async () => {
      const dados = {
        nome: 'João da Silva',
        cpfCnpj: '123.456.789-00',
        telefone: '(31) 99999-0000',
        email: 'joao@email.com',
      };
      const clienteCriado = { _id: 'abc123', ...dados, ativo: true };

      clienteRepository.findByCpfCnpj.mockResolvedValue(null);
      clienteRepository.create.mockResolvedValue(clienteCriado);

      const resultado = await clienteService.criar(dados);

      expect(clienteRepository.findByCpfCnpj).toHaveBeenCalledWith(dados.cpfCnpj);
      expect(clienteRepository.create).toHaveBeenCalledWith(dados);
      expect(resultado).toEqual(clienteCriado);
      expect(resultado.nome).toBe('João da Silva');
    });
  });

  describe('buscarPorId() — sucesso', () => {
    it('deve retornar cliente existente com seus veículos', async () => {
      const clienteMock = {
        _id: 'abc123',
        nome: 'Maria Oliveira',
        cpfCnpj: '987.654.321-00',
        veiculos: [{ placa: 'ABC-1234', marca: 'Fiat', modelo: 'Uno' }],
      };

      clienteRepository.findComVeiculos.mockResolvedValue(clienteMock);

      const resultado = await clienteService.buscarPorId('abc123');

      expect(clienteRepository.findComVeiculos).toHaveBeenCalledWith('abc123');
      expect(resultado).toEqual(clienteMock);
      expect(resultado.veiculos).toHaveLength(1);
    });
  });

  // ── CENÁRIOS DE ERRO ──────────────────────────────────────────────────────

  describe('criar() — erro', () => {
    it('deve lançar ApiError 409 quando CPF/CNPJ já existe', async () => {
      const dados = { nome: 'Pedro', cpfCnpj: '111.111.111-11', telefone: '(31) 88888-0000' };
      const clienteExistente = { _id: 'xyz999', ...dados };

      clienteRepository.findByCpfCnpj.mockResolvedValue(clienteExistente);

      await expect(clienteService.criar(dados))
        .rejects
        .toThrow(ApiError);

      await expect(clienteService.criar(dados))
        .rejects
        .toMatchObject({ statusCode: 409, message: expect.stringContaining('111.111.111-11') });

      expect(clienteRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('buscarPorId() — erro', () => {
    it('deve lançar ApiError 404 quando cliente não existe', async () => {
      clienteRepository.findComVeiculos.mockResolvedValue(null);

      await expect(clienteService.buscarPorId('id-invalido-999'))
        .rejects
        .toThrow(ApiError);

      await expect(clienteService.buscarPorId('id-invalido-999'))
        .rejects
        .toMatchObject({ statusCode: 404, message: 'Cliente não encontrado' });
    });
  });
});
