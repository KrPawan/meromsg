import BaseService from "./base.service";

class TimeTableService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/time-table';
    }

    async getTimeTables(classId) {
        return await this.getAsync(this.baseUrl + `?classId=${classId}`);
    }

    async getAllTimeTables() {
        return await this.getAsync(this.baseUrl);
    }

    async saveTimeTablesAsync(classId, sectionId, timeTables) {
        return await this.postAsync(this.baseUrl + `?classId=${classId}&sectionId=${sectionId}`, timeTables);
    }

    async updateTimeTablesAsync(classId, timeTables) {
        return await this.putAsync(this.baseUrl + `?classId=${classId}`, timeTables);
    }

    async deleteClassAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default TimeTableService = new TimeTableService();