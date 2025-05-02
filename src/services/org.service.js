import BaseService from "./base.service";

class OrgService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/org';
    }

    async getOrgAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async updateOrgAsync(org) {
        return await this.putAsync(this.baseUrl, org);
    }
}

export default OrgService = new OrgService();