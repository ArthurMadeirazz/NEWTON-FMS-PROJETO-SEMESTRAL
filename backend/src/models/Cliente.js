const mongoose = require('mongoose');

const enderecoSchema = new mongoose.Schema({
  rua:         { type: String, trim: true },
  numero:      { type: String, trim: true },
  complemento: { type: String, trim: true },
  bairro:      { type: String, trim: true },
  cidade:      { type: String, trim: true },
  estado:      { type: String, trim: true, maxlength: 2, uppercase: true },
  cep:         { type: String, trim: true },
}, { _id: false });

const clienteSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
    minlength: [2, 'Nome deve ter pelo menos 2 caracteres'],
  },
  cpfCnpj: {
    type: String,
    required: [true, 'CPF/CNPJ é obrigatório'],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'E-mail inválido'],
  },
  telefone: {
    type: String,
    required: [true, 'Telefone é obrigatório'],
    trim: true,
  },
  endereco: enderecoSchema,
  ativo: { type: Boolean, default: true },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual: veículos do cliente (join via Veiculo)
clienteSchema.virtual('veiculos', {
  ref: 'Veiculo',
  localField: '_id',
  foreignField: 'cliente',
});

// Índice para busca textual
clienteSchema.index({ nome: 'text', cpfCnpj: 'text' });

module.exports = mongoose.model('Cliente', clienteSchema);
