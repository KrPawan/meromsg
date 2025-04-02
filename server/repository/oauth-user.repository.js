import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { OAuthUser } from "../models/oauth-user.model";

class OAuthUserRepository {

    constructor(user) {
        this.oAuthDb = new Database("OAuthUser", OAuthUser, user);
    }

    async getOAuthUserByEmail(email) {
        return this.oAuthDb.fetchAsync({ "email": { [Constants.EQUALS]: email } }, ["tenantId", "userId", "name", "email", "hashedPassword", "phoneNumber", "userType", "status"]);
    }

    async getOAuthUserAsync(id) {
        return await this.oAuthDb.singleOrDefault({ "id": { [Constants.EQUALS]: id } });
    }

    async getAllUsersAsync() {
        return await this.oAuthDb.fetchAsync();
    }

    async saveOAuthUserAsync(model) {
        return await this.oAuthDb.insertAsync(model);
    }

    async updateOAuthUserAsync(id, model) {
        return await this.oAuthDb.updateAsync(id, model);
    }

    async deleteOAuthUserAsync(id) {
        return await this.oAuthDb.deleteAsync(id);
    }
}

const userRepositoryInstance = new OAuthUserRepository();
export default userRepositoryInstance;