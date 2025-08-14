import BaseService from "./base.service";

class AttendanceService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/attendance';
    }

    async saveAttendanceLogs(attendanceLogs) {
        return await this.postAsync(this.baseUrl, attendanceLogs);
    }

    async getAttendanceLogs(classId, sectionId, periodId, subjectId, date) {
        const params = new URLSearchParams({
            classId: classId,
            periodId: periodId,
            date: date.toISOString().split('T')[0],
            _t: Date.now() // Add timestamp to prevent caching
        });
        
        if (sectionId) {
            params.append('sectionId', sectionId);
        }
        
        // Add subjectId parameter if provided
        if (subjectId) {
            params.append('subjectId', subjectId);
        }
        
        return await this.getAsync(`${this.baseUrl}?${params.toString()}`);
    }
}

export default new AttendanceService();