import Database from "../db-config/database";

class UserRepository {

  constructor() {
    this.DB = new Database("users");
  }

  async getUserByEmail(email){
    return this.DB.FetchByKey('email', email);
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

const userRepositoryInstance = new UserRepository();
export default userRepositoryInstance;