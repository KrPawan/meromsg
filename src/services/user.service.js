import BaseService from "./base.service";

class UserService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/user';
    }

    async getUserAsync(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getMyProfileAsync(id) {
        return await this.getAsync(this.baseUrl + `?type=my-profile`);
    }

    async getAllUsersAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async saveUserAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }

    async updateUserAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, model);
    }

    async deleteUserAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default UserService = new UserService();