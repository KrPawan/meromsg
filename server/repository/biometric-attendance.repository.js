import Database from "../db-config/database";
import { 
    BiometricDevice, 
    StudentBiometricRegistration, 
    BiometricAttendanceLog, 
    StudentAttendance, 
    StudentAttendanceConfig,
    StudentAttendanceSummary,
    DailyAttendance
} from "../models";

export default class BiometricAttendanceRepository {
    constructor(user) {
        this.biometricDeviceTable = new Database(BiometricDevice, user);
        this.studentBiometricRegistrationTable = new Database(StudentBiometricRegistration, user);
        this.biometricAttendanceLogTable = new Database(BiometricAttendanceLog, user);
        this.studentAttendanceTable = new Database(StudentAttendance, user);
        this.studentAttendanceConfigTable = new Database(StudentAttendanceConfig, user);
        this.studentAttendanceSummaryTable = new Database(StudentAttendanceSummary, user);
        this.dailyAttendanceTable = new Database(DailyAttendance, user);
    }

    // Device Management
    async getAllDevicesAsync() {
        return await this.biometricDeviceTable.fetchAsync();
    }

    async getDeviceByIdAsync(deviceId) {
        return await this.biometricDeviceTable.singleOrDefault({ deviceId });
    }

    // Special method for device authentication that bypasses tenant filtering
    async getDeviceByIdForAuthAsync(deviceId) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').BiometricDevice, 
            null // No tenant filtering
        );
        return await tempDb.singleOrDefault({ deviceId });
    }

    async createDeviceAsync(device) {
        return await this.biometricDeviceTable.insertAsync(device);
    }

    async updateDeviceAsync(deviceId, device) {
        // First get the device to find its primary key (id)
        const existingDevice = await this.biometricDeviceTable.singleOrDefault({ deviceId });
        if (!existingDevice) {
            throw new Error(`Device with deviceId ${deviceId} not found`);
        }
        
        // Update using the primary key (id)
        return await this.biometricDeviceTable.updateAsync(existingDevice.id, device);
    }

    // Special method for device updates that bypasses tenant filtering
    async updateDeviceForAuthAsync(deviceId, device) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').BiometricDevice, 
            null // No tenant filtering
        );
        
        // First get the device to find its primary key (id)
        const existingDevice = await tempDb.singleOrDefault({ deviceId });
        if (!existingDevice) {
            throw new Error(`Device with deviceId ${deviceId} not found`);
        }
        
        // Update using the primary key (id)
        return await tempDb.updateAsync(existingDevice.id, device);
    }

    async deleteDeviceAsync(deviceId) {
        // First get the device to find its primary key (id)
        const existingDevice = await this.biometricDeviceTable.singleOrDefault({ deviceId });
        if (!existingDevice) {
            throw new Error(`Device with deviceId ${deviceId} not found`);
        }
        
        // Delete using the primary key (id)
        return await this.biometricDeviceTable.deleteAsync(existingDevice.id);
    }

    // Student Biometric Registration
    async registerStudentBiometricAsync(registration) {
        return await this.studentBiometricRegistrationTable.insertAsync(registration);
    }

    async getStudentBiometricRegistrationAsync(studentId) {
        return await this.studentBiometricRegistrationTable.fetchAsync({ studentId });
    }

    async getAllRegistrationsAsync() {
        return await this.studentBiometricRegistrationTable.fetchAsync();
    }

    async getBiometricRegistrationByBiometricIdAsync(biometricId) {
        return await this.studentBiometricRegistrationTable.singleOrDefault({ biometricId });
    }

    // Special method for biometric registration lookup that bypasses tenant filtering
    async getBiometricRegistrationByBiometricIdForAuthAsync(biometricId) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').StudentBiometricRegistration,
            null // No tenant filtering
        );
        return await tempDb.singleOrDefault({ biometricId });
    }

    async updateStudentBiometricRegistrationAsync(id, registration) {
        return await this.studentBiometricRegistrationTable.updateAsync(id, registration);
    }

    async deleteStudentBiometricRegistrationAsync(id) {
        return await this.studentBiometricRegistrationTable.deleteAsync(id);
    }

    // Biometric Attendance Logs
    async saveBiometricAttendanceLogAsync(log) {
        return await this.biometricAttendanceLogTable.insertAsync(log);
    }

    async saveBiometricAttendanceLogsAsync(logs) {
        return await this.biometricAttendanceLogTable.insertBulkAsync(logs);
    }

    async getUnprocessedLogsAsync() {
        const logs = await this.biometricAttendanceLogTable.fetchAsync({ processed: false });
        
        // Ensure timestamp is converted to Date object
        return logs.map(log => ({
            ...log,
            timestamp: log.timestamp instanceof Date ? log.timestamp : new Date(log.timestamp)
        }));
    }

    // Special method for processing logs without tenant filtering
    async getUnprocessedLogsForProcessingAsync() {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').BiometricAttendanceLog, 
            null // No tenant filtering
        );
        
        const logs = await tempDb.fetchAsync({ processed: false });
        
        // Ensure timestamp is converted to Date object
        return logs.map(log => ({
            ...log,
            timestamp: log.timestamp instanceof Date ? log.timestamp : new Date(log.timestamp)
        }));
    }

    async markLogAsProcessedAsync(id) {
        return await this.biometricAttendanceLogTable.updateAsync(
            id, 
            { processed: true, processedOn: new Date() }
        );
    }

    // Special method for marking logs as processed without tenant filtering
    async markLogAsProcessedForProcessingAsync(id) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').BiometricAttendanceLog, 
            null // No tenant filtering
        );
        
        // Update using the primary key (id) directly
        return await tempDb.updateAsync(
            id, 
            { processed: true, processedOn: new Date() }
        );
    }

    async getLogsByStudentAndDateAsync(studentId, startDate, endDate) {
        const query = `
            SELECT * FROM BiometricAttendanceLog 
            WHERE studentId = ? AND DATE(timestamp) BETWEEN ? AND ?
            ORDER BY timestamp ASC
        `;
        return await this.biometricAttendanceLogTable.fetchByQuery(query, [studentId, startDate, endDate]);
    }

    // Student Attendance
    async getStudentAttendanceAsync(studentId, date) {
        return await this.studentAttendanceTable.singleOrDefault({ studentId, date });
    }

    async saveStudentAttendanceAsync(attendance) {
        return await this.studentAttendanceTable.insertAsync(attendance);
    }

    async updateStudentAttendanceAsync(studentId, date, attendance) {
        // First get the existing attendance record to find its primary key
        const existingAttendance = await this.studentAttendanceTable.singleOrDefault({ studentId, date });
        if (!existingAttendance) {
            throw new Error(`Attendance record not found for student ${studentId} on date ${date}`);
        }
        
        // Update using the primary key (id)
        return await this.studentAttendanceTable.updateAsync(existingAttendance.id, attendance);
    }

    // Special methods for processing attendance without tenant filtering
    async getStudentAttendanceForProcessingAsync(studentId, date) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').StudentAttendance, 
            null // No tenant filtering
        );
        return await tempDb.singleOrDefault({ studentId, date });
    }

    async saveStudentAttendanceForProcessingAsync(attendance) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').StudentAttendance, 
            null // No tenant filtering
        );
        return await tempDb.insertAsync(attendance);
    }

    async updateStudentAttendanceForProcessingAsync(studentId, date, attendance) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').StudentAttendance, 
            null // No tenant filtering
        );
        
        // First get the existing attendance record to find its primary key
        const existingAttendance = await tempDb.singleOrDefault({ studentId, date });
        if (!existingAttendance) {
            throw new Error(`Attendance record not found for student ${studentId} on date ${date}`);
        }
        
        // Update using the primary key (id)
        return await tempDb.updateAsync(existingAttendance.id, attendance);
    }

    async getStudentAttendanceByDateRangeAsync(studentId, startDate, endDate) {
        const query = `
            SELECT * FROM StudentAttendance 
            WHERE studentId = ? AND date BETWEEN ? AND ?
            ORDER BY date ASC
        `;
        return await this.studentAttendanceTable.fetchByQuery(query, [studentId, startDate, endDate]);
    }

    async getClassAttendanceByDateAsync(classId, date) {
        const query = `
            SELECT sa.*, s.firstName, s.lastName, s.regNo, s.admissionNumber, sec.name as sectionName
            FROM StudentAttendance sa
            JOIN Student s ON sa.studentId = s.id AND sa.tenantId = s.tenantId
            LEFT JOIN Section sec ON sa.sectionId = sec.id AND sa.tenantId = sec.tenantId
            WHERE sa.classId = ? AND sa.date = ?
            ORDER BY s.firstName, s.lastName
        `;
        return await this.studentAttendanceTable.fetchByQuery(query, [classId, date]);
    }

    // Attendance Configuration
    async getAttendanceConfigAsync() {
        return await this.studentAttendanceConfigTable.singleOrDefault({ isActive: true });
    }

    async updateAttendanceConfigAsync(config) {
        if (config.id) {
            return await this.studentAttendanceConfigTable.updateAsync(config.id, config);
        } else {
            return await this.studentAttendanceConfigTable.insertAsync(config);
        }
    }

    // Reports and Analytics
    async getStudentAttendanceSummaryAsync(studentId, startDate, endDate) {
        const query = `
            SELECT * FROM v_student_attendance_summary 
            WHERE studentId = ? AND total_days > 0 AND tenantId = ?
        `;
        return await this.studentAttendanceSummaryTable.fetchByQuery(query, [studentId, this.studentAttendanceSummaryTable.user.tenantId]);
    }

    async getDailyAttendanceReportAsync(date) {
        const query = `
            SELECT 
                sa.studentId,
                s.firstName,
                s.lastName,
                s.regNo,
                s.admissionNumber,
                c.name as className,
                sec.name as sectionName,
                sa.status,
                sa.firstCheckIn,
                sa.lastCheckOut,
                sa.isLate,
                sa.isEarly,
                sa.lateMinutes,
                sa.earlyMinutes
            FROM StudentAttendance sa
            JOIN Student s ON sa.studentId = s.id AND sa.tenantId = s.tenantId
            JOIN Class c ON sa.classId = c.id AND sa.tenantId = c.tenantId
            LEFT JOIN Section sec ON sa.sectionId = sec.id AND sa.tenantId = sec.tenantId
            WHERE sa.date = ? AND sa.tenantId = ?
            ORDER BY s.firstName, s.lastName
        `;
        return await this.studentAttendanceTable.fetchByQuery(query, [date, this.studentAttendanceTable.user.tenantId]);
    }

    async getAttendanceSummaryByClassAsync(classId, startDate, endDate) {
        const query = `
            SELECT 
                sa.studentId,
                s.firstName,
                s.lastName,
                s.regNo,
                s.admissionNumber,
                COUNT(*) as total_days,
                COUNT(CASE WHEN sa.status = 'present' THEN 1 END) as present_days,
                COUNT(CASE WHEN sa.status = 'absent' THEN 1 END) as absent_days,
                COUNT(CASE WHEN sa.status = 'late' THEN 1 END) as late_days,
                ROUND(COUNT(CASE WHEN sa.status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2) as attendance_percentage
            FROM StudentAttendance sa
            JOIN Student s ON sa.studentId = s.id AND sa.tenantId = s.tenantId
            WHERE sa.classId = ? AND sa.date BETWEEN ? AND ?
            GROUP BY sa.studentId, s.firstName, s.lastName, s.regNo, s.admissionNumber
            ORDER BY s.firstName, s.lastName
        `;
        return await this.studentAttendanceTable.fetchByQuery(query, [classId, startDate, endDate]);
    }

    // Complex queries for attendance processing
    async getStudentShiftInfoAsync(studentId, date) {
        const query = `
            SELECT 
                ssc.name as shiftName,
                ssc.startTime,
                ssc.endTime,
                cso.startTime as overrideStartTime,
                cso.endTime as overrideEndTime
            FROM StudentClassMapping scm
            JOIN Class c ON scm.classId = c.id AND scm.tenantId = c.tenantId
            LEFT JOIN ClassShiftOverride cso ON scm.classId = cso.classId AND cso.effectiveFrom <= ?
            LEFT JOIN StudentShiftConfig ssc ON cso.shiftId = ssc.id
            WHERE scm.studentId = ? AND scm.tenantId = ?
            ORDER BY cso.effectiveFrom DESC
            LIMIT 1
        `;
        return await this.studentAttendanceTable.fetchByQuery(query, [date, studentId, this.biometricDeviceTable.user.tenantId]);
    }

    async getStudentClassInfoAsync(studentId) {
        const query = `
            SELECT 
                scm.classId,
                scm.sectionId,
                c.name as className,
                sec.name as sectionName
            FROM StudentClassMapping scm
            JOIN Class c ON scm.classId = c.id AND scm.tenantId = c.tenantId
            LEFT JOIN Section sec ON scm.sectionId = sec.id AND scm.tenantId = sec.tenantId
            WHERE scm.studentId = ? AND scm.tenantId = ?
        `;
        return await this.studentAttendanceTable.fetchByQuery(query, [studentId, this.biometricDeviceTable.user.tenantId]);
    }

    // Special method for getting student class info without tenant filtering
    async getStudentClassInfoForProcessingAsync(studentId) {
        // Create a temporary database instance without tenant filtering
        const tempDb = new (require('../db-config/database').default)(
            require('../models').StudentAttendance, 
            null // No tenant filtering
        );
        
        const query = `
            SELECT 
                scm.classId,
                scm.sectionId,
                c.name as className,
                sec.name as sectionName
            FROM StudentClassMapping scm
            JOIN Class c ON scm.classId = c.id AND scm.tenantId = c.tenantId
            LEFT JOIN Section sec ON scm.sectionId = sec.id AND scm.tenantId = sec.tenantId
            WHERE scm.studentId = ?
        `;
        return await tempDb.fetchByQuery(query, [studentId]);
    }
} 