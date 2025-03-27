import MariaDB from "./mariadb";

class Database extends MariaDB {
  constructor(TableName, Model) {
    super(TableName, Model);
  }

  async singleOrDefault(key, value) {
    return await super.singleOrDefault(key, value);
  }

  async fetchAsync(filters) {
    return await super.fetchAsync(filters);
  }

  async fetchByQuery(query, params) {
    return await super.fetchByQuery(query, params);
  }

  async countAsync() {
    return await super.countAsync();
  }

  async insertAsync(model) {
    return await super.insertAsync(model);
  }

  async insertBulkAsync(models) {
    if (models && models.length == 0) return;
    if (!models || !Array.isArray(models)) throw new Error("Invalid data: Expected a non-empty array.");
    
    return await super.insertBulkAsync(models);
  }

  async updateAsync(id, model) {
    return await super.updateAsync(id, model);
  }

  async updateBulkAsync(models){
    if (models && models.length == 0) return;
    if (!models || !Array.isArray(models)) throw new Error("Invalid data: Expected a non-empty array.");

    return await super.updateBulkAsync(models);
  }

  async deleteAsync(id) {
    return await super.deleteAsync(id);
  }

  async deleteBulkAsync(ids){
    if (ids && ids.length == 0) return;
    if (!ids || !Array.isArray(ids)) throw new Error("Invalid data: Expected a non-empty array.");
    
    return await super.deleteBulkAsync(ids);
  }
}

export default Database;