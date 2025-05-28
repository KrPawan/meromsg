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

    async getFiscalYearDetailAsync() {
        return await this.getAsync(this.baseUrl + `?type=fiscalyear`);
    }

    async saveFiscalYearDetailAsync(fiscalYearDetail) {
        return await this.postAsync(this.baseUrl + `?type=fiscalyear`, fiscalYearDetail);
    }

    async updateFiscalYearDetailAsync(id, fiscalYearDetail) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=fiscalyear`, fiscalYearDetail);
    }
}

export default OrgService = new OrgService();