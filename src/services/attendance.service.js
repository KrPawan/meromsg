import BaseService from "./base.service";

class AttendanceService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/attendance';
    }

    async saveAttendanceLogs(attendanceLogs) {
        return await this.postAsync(this.baseUrl, attendanceLogs);
    }
}

export default AttendanceService = new AttendanceService();