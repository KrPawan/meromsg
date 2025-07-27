import BaseService from "./base.service";

class CalendarConfigService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/calendar-config';
    }

    async getConfigAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async saveConfigAsync(config) {
        return await this.postAsync(this.baseUrl, config);
    }

    async updateConfigAsync(config) {
        return await this.putAsync(this.baseUrl, config);
    }

    async deleteConfigAsync(id) {
        return await this.deleteAsync(`${this.baseUrl}?id=${id}`);
    }

    async getAllConfigsAsync() {
        return await this.getAsync(this.baseUrl);
    }
}

export default new CalendarConfigService(); 