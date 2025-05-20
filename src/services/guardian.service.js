import BaseService from "./base.service";

class GuardianService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/guardian';
    }

    async getMyChildAsync(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}&type=my-child`);
    }

    async getMyChildrenAsync() {
        return await this.getAsync(this.baseUrl + `?type=my-children`);
    }
}

export default GuardianService = new GuardianService();