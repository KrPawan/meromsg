import Database from "../db-config/database";
import { OAuthUser } from "../models";

export default class OAuthUserRepository {

    constructor(user) {
        this.oAuthUserTable = new Database(OAuthUser, user);
    }

    async getOAuthUserByEmailAsync(email) {
        return await this.oAuthUserTable.singleOrDefault({ "email": { [Database.Operators.EQUALS]: email } }, ["tenantId", "userId", "email", "hashedPassword", "phoneNumber", "userType", "status"]);
    }

    async getOAuthUserByUserIdAsync(userId, userType) {
        return await this.oAuthUserTable.singleOrDefault({ [Database.Operators.AND]: [{ "userId": { [Database.Operators.EQUALS]: userId } }, { "userType": { [Database.Operators.EQUALS]: userType } }] });
    }

    async getOAuthUserAsync(id) {
        return await this.oAuthUserTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getAllUsersAsync() {
        return await this.oAuthUserTable.fetchAsync();
    }

    async saveOAuthUserAsync(oauthUser) {
        return await this.oAuthUserTable.insertAsync(oauthUser);
    }

    async updateOAuthUserAsync(id, oauthUser) {
        return await this.oAuthUserTable.updateAsync(id, oauthUser);
    }

    async deleteOAuthUserAsync(id) {
        return await this.oAuthUserTable.deleteAsync(id);
    }
}