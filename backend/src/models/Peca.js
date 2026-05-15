const mongoose = require('mongoose');

const pecaSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome da peça é obrigatório'],
    trim: true,
  },
  codigo: {
    type: String,
    required: [true, 'Código da peça é obrigatório'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  descricao:     { type: String, trim: true },
  fabricante:    { type: String, trim: true },
  precoUnitario: {
    type: Number,
    required: [true, 'Preço unitário é obrigatório'],
    min: [0, 'Preço não pode ser negativo'],
  },
  estoque: { type: Number, default: 0, min: 0 },
  ativo:   { type: Boolean, default: true },
}, { timestamps: true });

pecaSchema.index({ nome: 'text', codigo: 'text' });

module.exports = mongoose.model('Peca', pecaSchema);
