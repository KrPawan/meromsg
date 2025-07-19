import BaseService from "./base.service";

class DutySheetService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/duty-sheet';
    }

    async getDutySheetsByUserId(userId) {
        return await this.getAsync(this.baseUrl + `?userId=${userId}`);
    }

    async getMyDutySheets() {
        return await this.getAsync(this.baseUrl);
    }

    async getDutySheetById(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async saveDutySheet(dutySheet) {
        return await this.postAsync(this.baseUrl, dutySheet);
    }

    async updateDutySheet(dutySheet) {
        return await this.putAsync(this.baseUrl, dutySheet);
    }

    async deleteDutySheet(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default new DutySheetService(); 