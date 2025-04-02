import BaseService from "./base.service";

class UserRoleService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/user-role';
    }

    async getAllUserRolesAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async saveUserRoleAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }

    async updateUserRoleAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, model);
    }

    async deleteUserRoleAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default UserRoleService = new UserRoleService();