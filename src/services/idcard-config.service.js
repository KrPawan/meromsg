import BaseService from "./base.service";

class IdCardConfigService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/idcard-config';
    }

    async getConfigAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async saveConfigAsync(config) {
        return await this.postAsync(this.baseUrl, config);
    }
}

export default IdCardConfigService = new IdCardConfigService(); 