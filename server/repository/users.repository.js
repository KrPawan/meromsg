import Database from "../db-config/database";

class UserRepository {

  constructor() {
    this.DB = new Database("users");
  }

  async getUserAsync(id) {
  }

  async getAllUsersAsync() {
    return await this.DB.FetchAsync();
  }

  async addUserAsync(model) {
    return await this.DB.InsertAsync(model);
  }

  async updateUserAsync(id, model) {
    return await this.DB.UpdateAsync(id, model);
  }

  async deleteUserAsync(id) {
    return await this.DB.DeleteAsync(id);
  }
}

export default UserRepository = new UserRepository();