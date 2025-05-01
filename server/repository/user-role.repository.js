import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { UserRole, UserRoleMapping } from "../models/user-roles.model";

export default class UserRoleRepository {

    constructor(user) {
        this.userRoleDb = new Database("UserRole", UserRole, user);
        this.userRoleMappingDb = new Database("UserRoleMapping", UserRoleMapping, user);
    }

    async getUserRoleAsync(id) {
        return await this.userRoleDb.singleOrDefault({ "id": { [Constants.EQUALS]: id } });
    }

    async getUserRoleMappingAsync(id) {
        const userRoleMapping = await this.userRoleMappingDb.singleOrDefault({ "userId": { [Constants.EQUALS]: id } });
        if (userRoleMapping) {
            return await this.getUserRoleAsync(userRoleMapping.userRoleId);
        }

        return [];
    }

    async getAllUserRolesAsync() {
        const userRoles = await this.userRoleDb.fetchAsync();
        userRoles.forEach(userRole => {
            userRole.permissions = JSON.parse(userRole.permissions);
        })

        return userRoles;
    }

    async saveUserRoleAsync(model) {
        model.permissions = JSON.stringify(model.permissions);
        return await this.userRoleDb.insertAsync(model);
    }

    async updateUserRoleAsync(id, model) {
        model.permissions = JSON.stringify(model.permissions);
        return await this.userRoleDb.updateAsync(id, model);
    }

    async deleteUserRoleAsync(id) {
        return await this.userRoleDb.deleteAsync(id);
    }
}