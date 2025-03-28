import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { User } from "../models/user.model";

class UserRepository {

  constructor() {
    this.DB = new Database("users", User);
  }

  async getUserByEmail(email) {
    return this.DB.fetchAsync({ 'email': { [Constants.EQUALS]: email } });
  }

  async getUserAsync(id) {
  }

  async getAllUsersAsync() {
    return await this.DB.fetchAsync();
  }

  async addUserAsync(model) {
    return await this.DB.insertAsync(model);
  }

  async updateUserAsync(id, model) {
    return await this.DB.updateAsync(id, model);
  }

  async deleteUserAsync(id) {
    return await this.DB.deleteAsync(id);
  }
}

const userRepositoryInstance = new UserRepository();
export default userRepositoryInstance;