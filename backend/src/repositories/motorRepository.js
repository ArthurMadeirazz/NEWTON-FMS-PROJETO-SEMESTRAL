const BaseRepository = require('./BaseRepository');
const Motor = require('../models/Motor');

class MotorRepository extends BaseRepository {
  constructor() {
    super(Motor);
  }

  async findByVeiculo(veiculoId) {
    return this.findOne({ veiculo: veiculoId }, [{ path: 'veiculo', populate: 'cliente' }]);
  }
}

module.exports = new MotorRepository();
