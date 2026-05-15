const mongoose = require('mongoose');

const motorSchema = new mongoose.Schema({
  codigo: {
    type: String,
    required: [true, 'Código do motor é obrigatório'],
    trim: true,
    uppercase: true,
  },
  tipo: {
    type: String,
    required: [true, 'Tipo é obrigatório'],
    enum: {
      values: ['gasolina', 'diesel', 'flex', 'elétrico', 'híbrido'],
      message: 'Tipo inválido: {VALUE}',
    },
  },
  cilindradas:   { type: Number, required: [true, 'Cilindradas são obrigatórias'], min: 0 },
  numeroCilindros:{ type: Number, default: 4, min: 1 },
  potencia:      { type: Number },       // cv
  torque:        { type: Number },       // Nm
  numeroSerie:   { type: String, trim: true },
  veiculo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Veiculo',
    required: [true, 'Veículo é obrigatório'],
    unique: true, // cada veículo tem 1 motor
  },
  observacoes: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Motor', motorSchema);
