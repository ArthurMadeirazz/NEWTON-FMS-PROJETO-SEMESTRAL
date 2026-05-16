const mongoose = require('mongoose');

// Sub-documento: etapa da retífica
const etapaSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    enum: [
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
    ],
  },
  status: {
    type: String,
    enum: ['pendente', 'em_andamento', 'concluida', 'pulada'],
    default: 'pendente',
  },
  tecnico:    { type: String, trim: true },
  inicio:     { type: Date },
  fim:        { type: Date },
  observacao: { type: String, trim: true },
}, { _id: true, timestamps: false });

// Sub-documento: peça utilizada na OS
const pecaUtilizadaSchema = new mongoose.Schema({
  peca: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Peca',
    required: true,
  },
  quantidade: { type: Number, required: true, min: 1 },
  precoUnit:  { type: Number, required: true, min: 0 },
}, { _id: false });

// Schema principal
const ordemServicoSchema = new mongoose.Schema({
  numero: {
    type: String,
    unique: true,
    // gerado automaticamente via pre-save
  },
  cliente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente',
    required: [true, 'Cliente é obrigatório'],
  },
  veiculo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Veiculo',
    required: [true, 'Veículo é obrigatório'],
  },
  descricao: { type: String, trim: true },
  status: {
    type: String,
    enum: ['aberta', 'em_andamento', 'aguardando_peca', 'concluida', 'entregue', 'cancelada'],
    default: 'aberta',
  },
  prioridade: {
    type: String,
    enum: ['baixa', 'normal', 'alta', 'urgente'],
    default: 'normal',
  },
  etapas:          { type: [etapaSchema], default: [] },
  pecasUtilizadas: { type: [pecaUtilizadaSchema], default: [] },
  previsaoEntrega: { type: Date },
  dataEntrega:     { type: Date },
  valorMaoObra:    { type: Number, default: 0, min: 0 },
  valorTotal:      { type: Number, default: 0, min: 0 },
  observacoes:     { type: String, trim: true },
  criadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ── Geração automática do número da OS ───────────────────────────────────────
ordemServicoSchema.pre('save', async function (next) {
  if (!this.numero) {
    const ano = new Date().getFullYear();
    const count = await this.constructor.countDocuments({
      createdAt: {
        $gte: new Date(`${ano}-01-01`),
        $lt: new Date(`${ano + 1}-01-01`),
      },
    });
    this.numero = `OS-${ano}-${String(count + 1).padStart(5, '0')}`;
  }

  // Recalcula valorTotal
  const totalPecas = this.pecasUtilizadas.reduce(
    (acc, p) => acc + p.quantidade * p.precoUnit, 0
  );
  this.valorTotal = totalPecas + (this.valorMaoObra || 0);

  next();
});

ordemServicoSchema.index({ cliente: 1 });
ordemServicoSchema.index({ status: 1 });
ordemServicoSchema.index({ numero: 1 });
ordemServicoSchema.index({ createdAt: -1 });

module.exports = mongoose.model('OrdemServico', ordemServicoSchema);
