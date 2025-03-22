import MariaDB from "./mariadb";

class Database extends MariaDB {
  constructor(TableName) {
    super(TableName);
  }

  async FetchAsync() {
    return await super.FetchAsync();
  }

  async FetchColumnsAsync(columns) {
    return await super.FetchColumnsAsync(columns);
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