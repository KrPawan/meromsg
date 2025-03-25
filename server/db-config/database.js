import MariaDB from "./mariadb";

class Database extends MariaDB {
  constructor(TableName) {
    super(TableName);
  }

  async FetchAsync() {
    return await super.FetchAsync();
  }

  async FetchByKey(key, value) {
    return await super.FetchByKey(key, value);
  }

  async FetchByQuery(query, params) {
    return await super.FetchByQuery(query, params);
  }

  async CountAsync() {
    return await super.CountAsync();
  }

  async InsertAsync(model) {
    return await super.InsertAsync(model);
  }

  async UpdateAsync(id, model) {
    return await super.UpdateAsync(id, model);
  }

  async DeleteAsync(id) {
    return await super.DeleteAsync(id);
  }
}

export default Database;