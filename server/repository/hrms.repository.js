import Database from "../db-config/database";
import { EmployeeAttendance, LeaveType, LeaveApplication, AttendanceConfiguration, EmployeeShift } from "../models";

export default class HRMSRepository {

    constructor(user) {
        this.user = user;
        this.employeeAttendanceTable = new Database(EmployeeAttendance, user);
        this.leaveTypeTable = new Database(LeaveType, user);
        this.leaveApplicationTable = new Database(LeaveApplication, user);
        this.attendanceConfigurationTable = new Database(AttendanceConfiguration, user);
        this.employeeShiftTable = new Database(EmployeeShift, user);
    }

    // Attendance Management
    async getEmployeeAttendanceAsync(userId, startDate, endDate) {
        const filters = { "userId": { [Database.Operators.EQUALS]: userId } };
        if (startDate && endDate) {
            filters.date = {
                [Database.Operators.GREATER_THAN_EQUAL_TO]: startDate,
                [Database.Operators.LESS_THAN_EQUAL_TO]: endDate
            };
        }
        return await this.employeeAttendanceTable.fetchAsync(filters);
    }

    async getAttendanceByDateAsync(date) {
        return await this.employeeAttendanceTable.fetchAsync({
            "date": { [Database.Operators.EQUALS]: date }
        });
    }

    async saveEmployeeAttendanceAsync(attendanceData) {
        // Support both single and bulk insert
        const records = Array.isArray(attendanceData) ? attendanceData : [attendanceData];
        for (const record of records) {
            // Fetch shift for this user and date
            let shift = await this.getCurrentEmployeeShiftAsync(record.userId, record.date);
            let shiftStart = shift?.shiftStart;
            let shiftEnd = shift?.shiftEnd;
            // Calculate times in minutes
            function timeToMinutes(t) {
                if (!t) return null;
                const [h, m] = t.split(":").map(Number);
                return h * 60 + m;
            }
            const checkInMin = timeToMinutes(record.checkIn);
            const checkOutMin = timeToMinutes(record.checkOut);
            const shiftStartMin = timeToMinutes(shiftStart);
            const shiftEndMin = timeToMinutes(shiftEnd);
            // Calculate delays
            let lateEntry = 0, earlyExit = 0, totalHours = 0, totalDelay = 0;
            if (checkInMin != null && shiftStartMin != null) {
                lateEntry = Math.max(0, checkInMin - shiftStartMin);
            }
            if (checkOutMin != null && shiftEndMin != null) {
                earlyExit = Math.max(0, shiftEndMin - checkOutMin);
            }
            if (checkInMin != null && checkOutMin != null) {
                totalHours = (checkOutMin - checkInMin) / 60;
            }
            totalDelay = lateEntry + earlyExit;
            record.lateEntry = lateEntry;
            record.earlyExit = earlyExit;
            record.totalHours = totalHours;
            record.totalDelay = totalDelay;
        }

        return await this.employeeAttendanceTable.insertBulkAsync(records);
    }

    async updateEmployeeAttendanceAsync(id, attendanceData) {
        return await this.employeeAttendanceTable.updateAsync(id, attendanceData);
    }

    async getAttendanceStatsAsync(month, year) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        const attendance = await this.employeeAttendanceTable.fetchAsync({
            "date": {
                [Database.Operators.GREATER_THAN_EQUAL_TO]: startDate,
                [Database.Operators.LESS_THAN_EQUAL_TO]: endDate
            }
        });

        return {
            totalDays: attendance.length,
            presentDays: attendance.filter(a => a.status === 'present').length,
            absentDays: attendance.filter(a => a.status === 'absent').length,
            lateDays: attendance.filter(a => a.status === 'late').length,
            averageHours: attendance.reduce((sum, a) => sum + (a.totalHours || 0), 0) / attendance.length || 0
        };
    }

    // Leave Type Management
    async getAllLeaveTypesAsync() {
        return await this.leaveTypeTable.fetchAsync();
    }

    async getLeaveTypeAsync(id) {
        return await this.leaveTypeTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async saveLeaveTypeAsync(leaveType) {
        return await this.leaveTypeTable.insertAsync(leaveType);
    }

    async updateLeaveTypeAsync(id, leaveType) {
        return await this.leaveTypeTable.updateAsync(id, leaveType);
    }

    async deleteLeaveTypeAsync(id) {
        return await this.leaveTypeTable.deleteAsync(id);
    }

    // Leave Application Management
    async getAllLeaveApplicationsAsync(filters = {}) {
        return await this.leaveApplicationTable.fetchAsync(filters);
    }

    async getLeaveApplicationAsync(id) {
        return await this.leaveApplicationTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getEmployeeLeaveApplicationsAsync(userId) {
        return await this.leaveApplicationTable.fetchAsync({
            "userId": { [Database.Operators.EQUALS]: userId }
        });
    }

    async saveLeaveApplicationAsync(leaveApplication) {
        return await this.leaveApplicationTable.insertAsync(leaveApplication);
    }

    async updateLeaveApplicationAsync(id, leaveApplication) {
        return await this.leaveApplicationTable.updateAsync(id, leaveApplication);
    }

    async approveLeaveApplicationAsync(id, remarks = '') {
        const leaveApp = await this.getLeaveApplicationAsync(id);
        if (!leaveApp) {
            throw new Error('Leave application not found');
        }

        return await this.leaveApplicationTable.updateAsync(id, {
            status: 'approved',
            approvedBy: this.user.id,
            approvedOn: this.leaveApplicationTable.currentDateTimeString(),
            remarks: remarks
        });
    }

    async rejectLeaveApplicationAsync(id, remarks = '') {
        const leaveApp = await this.getLeaveApplicationAsync(id);
        if (!leaveApp) {
            throw new Error('Leave application not found');
        }

        return await this.leaveApplicationTable.updateAsync(id, {
            status: 'rejected',
            approvedBy: this.user.id,
            approvedOn: this.leaveApplicationTable.currentDateTimeString(),
            remarks: remarks
        });
    }

    async getLeaveBalanceAsync(userId, year) {
        const leaveApplications = await this.leaveApplicationTable.fetchAsync({
            "userId": { [Database.Operators.EQUALS]: userId },
            "status": { [Database.Operators.EQUALS]: 'approved' }
        });

        const leaveTypes = await this.getAllLeaveTypesAsync();
        const balance = {};

        leaveTypes.forEach(leaveType => {
            const usedDays = leaveApplications
                .filter(la => la.leaveTypeId === leaveType.id)
                .reduce((sum, la) => sum + la.totalDays, 0);
            
            balance[leaveType.id] = {
                leaveType: leaveType,
                totalDays: leaveType.maxDaysPerYear,
                usedDays: usedDays,
                remainingDays: leaveType.maxDaysPerYear - usedDays
            };
        });

        return balance;
    }

    // Attendance Configuration
    async getAttendanceConfigurationAsync() {
        const config = await this.attendanceConfigurationTable.singleOrDefault();
        if (config) {
            config.weekendDays = JSON.parse(config.weekendDays || '[]');
            config.holidays = JSON.parse(config.holidays || '[]');
        }
        return config;
    }

    async saveAttendanceConfigurationAsync(config) {
        const existingConfig = await this.getAttendanceConfigurationAsync();
        if (existingConfig) {
            config.weekendDays = JSON.stringify(config.weekendDays);
            config.holidays = JSON.stringify(config.holidays);
            return await this.attendanceConfigurationTable.updateAsync(existingConfig.id, config);
        } else {
            config.weekendDays = JSON.stringify(config.weekendDays);
            config.holidays = JSON.stringify(config.holidays);
            return await this.attendanceConfigurationTable.insertAsync(config);
        }
    }

    // Salary calculation based on attendance
    async calculateSalaryWithAttendanceAsync(userId, month, year) {
        const attendance = await this.getEmployeeAttendanceAsync(userId, 
            new Date(year, month - 1, 1), 
            new Date(year, month, 0)
        );

        const presentDays = attendance.filter(a => a.status === 'present').length;
        const totalWorkingDays = attendance.length;
        const attendancePercentage = totalWorkingDays > 0 ? (presentDays / totalWorkingDays) * 100 : 0;

        return {
            presentDays,
            totalWorkingDays,
            attendancePercentage,
            absentDays: attendance.filter(a => a.status === 'absent').length,
            lateDays: attendance.filter(a => a.status === 'late').length
        };
    }

    // Employee Shift Management
    async assignEmployeeShiftAsync(userId, shiftStart, shiftEnd, effectiveFrom) {
        // Insert a new shift record for the employee
        return await this.employeeShiftTable.insertAsync({ userId, shiftStart, shiftEnd, effectiveFrom });
    }

    async getCurrentEmployeeShiftAsync(userId, date) {
        // Get the most recent shift effective on or before the given date
        const filters = {
            userId: { [Database.Operators.EQUALS]: userId },
            effectiveFrom: { [Database.Operators.LESS_THAN_EQUAL_TO]: date }
        };
        const shifts = await this.employeeShiftTable.fetchAsync(filters, { orderBy: 'effectiveFrom', order: 'DESC', limit: 1 });
        return shifts && shifts.length > 0 ? shifts[0] : null;
    }

    async getEmployeeShiftHistoryAsync(userId) {
        // Get all shift records for the employee, ordered by effectiveFrom desc
        const filters = { userId: { [Database.Operators.EQUALS]: userId } };
        return await this.employeeShiftTable.fetchAsync(filters, { orderBy: 'effectiveFrom', order: 'DESC' });
    }
} 