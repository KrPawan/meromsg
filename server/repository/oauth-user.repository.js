import Database from "../db-config/database";
import { OAuthUser } from "../models/oauth-user.model";

export default class OAuthUserRepository {

    constructor(user) {
        this.oAuthDb = new Database("OAuthUser", OAuthUser, user);
    }

    async getOAuthUserByEmailAsync(email) {
        return await this.oAuthDb.singleOrDefault({ "email": { [Database.Operators.EQUALS]: email } }, ["tenantId", "userId", "email", "hashedPassword", "phoneNumber", "userType", "status"]);
    }

    async getOAuthUserByUserIdAsync(userId) {
        return await this.oAuthDb.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
    }

    async getOAuthUserAsync(id) {
        return await this.oAuthDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getAllUsersAsync() {
        return await this.oAuthDb.fetchAsync();
    }

    async saveOAuthUserAsync(oauthUser) {
        return await this.oAuthDb.insertAsync(oauthUser);
    }

    async updateOAuthUserAsync(id, oauthUser) {
        return await this.oAuthDb.updateAsync(id, oauthUser);
    }

    async deleteOAuthUserAsync(id) {
        return await this.oAuthDb.deleteAsync(id);
    }
}