import Database from "../db-config/database";
import { UserRoleMapping } from "../models/user-roles.model";

export default class UserRoleMappingRepository {

    constructor(user) {
        this.userRoleMappingDb = new Database("UserRoleMapping", UserRoleMapping, user);
    }

    async saveUserRoleMappingsAsync(userId, userRoleId) {
        const userRoleMapping = this.getUserRoleMapping(userId, userRoleId);
        return await this.userRoleMappingDb.insertAsync(userRoleMapping);
    }

    async updateUserRoleMappingAsync(userId, userRoleId) {
        let userRoleMapping = await this.userRoleMappingDb.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
        if (userRoleMapping) {
            if (userRoleMapping.userRoleId != userRoleId) {
                userRoleMapping.userRoleId = userRoleId;
                return await this.userRoleMappingDb.updateAsync(userRoleMapping.id, userRoleMapping);
            }
        } else {
            userRoleMapping = this.getUserRoleMapping(id, userRoleId);
            return await this.userRoleMappingDb.insertAsync(userRoleMapping);
        }
    }

    getUserRoleMapping(userId, userRoleId) {
        return {
            userId: userId,
            userRoleId: userRoleId
        };
    }
}