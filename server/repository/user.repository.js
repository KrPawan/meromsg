import Database from "../db-config/database";
import { UserRoleMapping } from "../models/user-roles.model";
import { User } from "../models/user.model";
import { EmailSenderService } from "../services";

export default class UserRepository {

    constructor(user) {
        this.userDb = new Database("User", User, user);
        this.userRoleMappingDb = new Database("UserRoleMapping", UserRoleMapping, user);
        this.emailSenderService = new EmailSenderService();
    }

    async getUserAsync(id) {
        return this.userDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } })
    }

    async getAllUsersAsync() {
        return await this.userDb.fetchAsync();
    }

    async saveUserAsync(model) {
        const userId = await this.userDb.insertAsync(model);
        const userRoleMapping = this.getUserRoleMapping(userId, model.userRoleId);

        await this.userRoleMappingDb.insertAsync(userRoleMapping);
        return userId;
    }

    async updateUserAsync(id, model) {
        this.emailSenderService.sendEmailAsync("pustam1000@gmail.com", "Invitation", null, "invitation");
        let userRoleMappings = await this.userRoleMappingDb.fetchAsync({ "userId": { [Database.Operators.EQUALS]: id } });
        if (!userRoleMappings || !userRoleMappings.length) {
            const userRoleMapping = this.getUserRoleMapping(id, model.userRoleId);
            await this.userRoleMappingDb.insertAsync(userRoleMapping);
        } else {
            userRoleMappings.forEach(roleMapping => {
                roleMapping.userRoleId = model.userRoleId;
            });

            await this.userRoleMappingDb.updateBulkAsync(userRoleMappings);
        }

        return await this.userDb.updateAsync(id, model);
    }

    async deleteUserAsync(id) {
        return await this.userDb.deleteAsync(id);
    }

    getUserRoleMapping(userId, userRoleId) {
        return {
            userId: userId,
            userRoleId: userRoleId
        };
    }
}
