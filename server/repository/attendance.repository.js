import Database from "../db-config/database";
import { AttendanceLogs } from "../models/attendance.model";

export default class AttendanceRepository {

    constructor(user) {
        this.attendanceLogsTable = new Database("AttendanceLogs", AttendanceLogs, user);
        this.user = user;
    }

    async saveAttendanceLogs(attendanceLogs) {
        const date = new Date();
        attendanceLogs.forEach(log => {
            log.year = date.getUTCFullYear();
            log.month = date.getUTCMonth() + 1; // month is index based starting from 0
            log.day = date.getUTCDate();
        })
        return await this.attendanceLogsTable.insertBulkAsync(attendanceLogs);
    }
}
