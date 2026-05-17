/**
 * Repositório base genérico.
 * Princípio SOLID aplicado:
 *   - OCP: aberto para extensão (subclasses sobrescrevem), fechado para modificação
 *   - DIP: Services dependem desta abstração, não de modelos concretos
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findAll({ filter = {}, pagina = 1, limite = 10, sort = { createdAt: -1 }, populate = [] } = {}) {
    const skip  = (pagina - 1) * limite;
    let query   = this.model.find(filter).sort(sort).skip(skip).limit(limite);
    populate.forEach(p => { query = query.populate(p); });
    const [data, total] = await Promise.all([query.exec(), this.model.countDocuments(filter)]);
    return { data, total };
  }

  async findById(id, populate = []) {
    let query = this.model.findById(id);
    populate.forEach(p => { query = query.populate(p); });
    return query.exec();
  }

  async findOne(filter, populate = []) {
    let query = this.model.findOne(filter);
    populate.forEach(p => { query = query.populate(p); });
    return query.exec();
  }

  async create(data) {
    const doc = new this.model(data);
    return doc.save();
  }

  async updateById(id, data, options = { new: true, runValidators: true }) {
    return this.model.findByIdAndUpdate(id, data, options);
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }

  async exists(filter) {
    return this.model.exists(filter);
  }
}

module.exports = BaseRepository;
