const mongoose = require('mongoose');

const veiculoSchema = new mongoose.Schema({
  placa: {
    type: String,
    required: [true, 'Placa é obrigatória'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  marca:  { type: String, required: [true, 'Marca é obrigatória'], trim: true },
  modelo: { type: String, required: [true, 'Modelo é obrigatório'], trim: true },
  ano: {
    type: Number,
    required: [true, 'Ano é obrigatório'],
    min: [1900, 'Ano inválido'],
    max: [new Date().getFullYear() + 1, 'Ano inválido'],
  },
  cor:          { type: String, trim: true },
  quilometragem:{ type: Number, default: 0, min: 0 },
  cliente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente',
    required: [true, 'Cliente é obrigatório'],
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual: motor do veículo
veiculoSchema.virtual('motor', {
  ref: 'Motor',
  localField: '_id',
  foreignField: 'veiculo',
  justOne: true,
});

veiculoSchema.index({ cliente: 1 });
veiculoSchema.index({ placa: 1 });

module.exports = mongoose.model('Veiculo', veiculoSchema);
