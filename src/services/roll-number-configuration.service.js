import BaseService from "./base.service";

class RollNumberConfigurationService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/roll-number-configuration';
    }

    async getRollNumberConfigurationAsync(classId) {
        return await this.getAsync(this.baseUrl + `?classId=${classId}`);
    }

    async saveRollNumberConfigurationAsync(rollNumberConfiguration) {
        return await this.postAsync(this.baseUrl, rollNumberConfiguration)
    }

    async updateRollNumberConfigurationAsync(id, rollNumberConfiguration) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, rollNumberConfiguration)
    }
}

export default RollNumberConfigurationService = new RollNumberConfigurationService();