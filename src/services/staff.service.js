import BaseService from "./base.service";

class StaffService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/staff';
    }

    async getStaffAsync(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getAllStaffsAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async saveStaffAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }

    async updateStaffAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, model);
    }

    async deleteStaffAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default StaffService = new StaffService();