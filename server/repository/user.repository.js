import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { User } from "../models/user.model";

export default class UserRepository {

    constructor(user) {
        this.userDb = new Database("User", User, user);
    }

    async getUserAsync(id) {
        return this.userDb.singleOrDefault({ "id": { [Constants.EQUALS]: id } })
    }

    async getAllUsersAsync() {
        return await this.userDb.fetchAsync();
    }

    async saveUserAsync(model) {
        return await this.userDb.insertAsync(model);
    }

    async updateUserAsync(id, model) {
        return await this.userDb.updateAsync(id, model);
    }

    async deleteUserAsync(id) {
        return await this.userDb.deleteAsync(id);
    }
}
