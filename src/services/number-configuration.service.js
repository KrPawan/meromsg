import BaseService from "./base.service";

class NumberConfigurationService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/number-configuration';
    }

    // Roll number configuration
    async getRollNumberConfigurationAsync(classId) {
        return await this.getAsync(this.baseUrl + `?classId=${classId}&type=rollnumber`);
    }

    async saveRollNumberConfigurationAsync(rollNumberConfiguration) {
        return await this.postAsync(this.baseUrl + `?type=rollnumber`, rollNumberConfiguration)
    }

    async updateRollNumberConfigurationAsync(id, rollNumberConfiguration) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=rollnumber`, rollNumberConfiguration)
    }

    // Bill number configuration
    async getBillNumberConfigurationAsync() {
        return await this.getAsync(this.baseUrl + `?type=billnumber`);
    }

    async saveBillNumberConfigurationAsync(rollNumberConfiguration) {
        return await this.postAsync(this.baseUrl + `?type=billnumber`, rollNumberConfiguration)
    }

    async updateBillNumberConfigurationAsync(id, rollNumberConfiguration) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=billnumber`, rollNumberConfiguration)
    }

    // Receipt number configuration
    async getReceiptNumberConfigurationAsync() {
        return await this.getAsync(this.baseUrl + `?type=receiptnumber`);
    }

    async saveReceiptNumberConfigurationAsync(rollNumberConfiguration) {
        return await this.postAsync(this.baseUrl + `?type=receiptnumber`, rollNumberConfiguration)
    }

    async updateReceiptNumberConfigurationAsync(id, rollNumberConfiguration) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=receiptnumber`, rollNumberConfiguration)
    }
}

export default NumberConfigurationService = new NumberConfigurationService();