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

    async getAllDesignationsAsync() {
        return await this.getAsync(this.baseUrl +`?type=designation`);
    }

    async saveDesignationAsync(designation) {
        return await this.postAsync(this.baseUrl + `?type=designation`, designation);
    }

    async updateDesignationAsync(id, designation) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=designation`, designation);
    }

    async deleteDesignationAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}&type=designation`);
    }

    async getAllDepartmentsAsync() {
        return await this.getAsync(this.baseUrl +`?type=department`);
    }

    async saveDepartmentAsync(department) {
        return await this.postAsync(this.baseUrl + `?type=department`, department);
    }

    async updateDepartmentAsync(id, department) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=department`, department);
    }

    async deleteDepartmentAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}&type=department`);
    }

    async getAllLocationsAsync() {
        return await this.getAsync(this.baseUrl +`?type=location`);
    }

    async saveLocationAsync(location) {
        return await this.postAsync(this.baseUrl + `?type=location`, location);
    }

    async updateLocationAsync(id, location) {
        return await this.putAsync(this.baseUrl + `?id=${id}&type=location`, location);
    }

    async deleteLocationAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}&type=location`);
    }
}

export default OrgService = new OrgService();