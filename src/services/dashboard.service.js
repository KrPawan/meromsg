import BaseService from "./base.service";

class DashboardService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/dashboard';
    }

    async getDashboardStatsAsync() {
        return await this.getAsync(this.baseUrl + '/stats');
    }

    async getAttendanceStatsAsync() {
        return await this.getAsync(this.baseUrl + '/attendance');
    }

    async getFinancialStatsAsync() {
        return await this.getAsync(this.baseUrl + '/financial');
    }

    async getAcademicStatsAsync() {
        return await this.getAsync(this.baseUrl + '/academic');
    }

    async getRecentActivitiesAsync() {
        return await this.getAsync(this.baseUrl + '/activities');
    }
}

export default DashboardService = new DashboardService();