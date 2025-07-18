import BaseService from "./base.service";

class HRMSService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/hrms';
    }

    // Attendance Management
    async getEmployeeAttendanceAsync(userId, startDate, endDate) {
        const params = new URLSearchParams();
        if (userId) params.append('userId', userId);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        
        return await this.getAsync(`${this.baseUrl}/attendance?${params.toString()}`);
    }

    async getAttendanceByDateAsync(date) {
        return await this.getAsync(`${this.baseUrl}/attendance?date=${date}`);
    }

    async saveEmployeeAttendanceAsync(attendanceData) {
        return await this.postAsync(`${this.baseUrl}/attendance`, attendanceData);
    }

    async updateEmployeeAttendanceAsync(id, attendanceData) {
        return await this.putAsync(`${this.baseUrl}/attendance?id=${id}`, attendanceData);
    }

    async getAttendanceStatsAsync(month, year) {
        return await this.getAsync(`${this.baseUrl}/attendance/stats?month=${month}&year=${year}`);
    }

    // Leave Type Management
    async getAllLeaveTypesAsync() {
        return await this.getAsync(`${this.baseUrl}/leave-types`);
    }

    async getLeaveTypeAsync(id) {
        return await this.getAsync(`${this.baseUrl}/leave-types?id=${id}`);
    }

    async saveLeaveTypeAsync(leaveType) {
        return await this.postAsync(`${this.baseUrl}/leave-types`, leaveType);
    }

    async updateLeaveTypeAsync(id, leaveType) {
        return await this.putAsync(`${this.baseUrl}/leave-types?id=${id}`, leaveType);
    }

    async deleteLeaveTypeAsync(id) {
        return await this.deleteAsync(`${this.baseUrl}/leave-types?id=${id}`);
    }

    // Leave Application Management
    async getAllLeaveApplicationsAsync(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.getAsync(`${this.baseUrl}/leave-applications?${params.toString()}`);
    }

    async getLeaveApplicationAsync(id) {
        return await this.getAsync(`${this.baseUrl}/leave-applications?id=${id}`);
    }

    async getEmployeeLeaveApplicationsAsync(userId) {
        return await this.getAsync(`${this.baseUrl}/leave-applications?userId=${userId}`);
    }

    async saveLeaveApplicationAsync(leaveApplication) {
        return await this.postAsync(`${this.baseUrl}/leave-applications`, leaveApplication);
    }

    async updateLeaveApplicationAsync(id, leaveApplication) {
        return await this.putAsync(`${this.baseUrl}/leave-applications?id=${id}`, leaveApplication);
    }

    async approveLeaveApplicationAsync(id, remarks = '') {
        return await this.putAsync(`${this.baseUrl}/leave-applications/approve?id=${id}`, {
            remarks
        });
    }

    async rejectLeaveApplicationAsync(id, remarks = '') {
        return await this.putAsync(`${this.baseUrl}/leave-applications/reject?id=${id}`, {
            remarks
        });
    }

    async getLeaveBalanceAsync(userId, year) {
        return await this.getAsync(`${this.baseUrl}/leave-balance?userId=${userId}&year=${year}`);
    }

    // Attendance Configuration
    async getAttendanceConfigurationAsync() {
        return await this.getAsync(`${this.baseUrl}/attendance-config`);
    }

    async saveAttendanceConfigurationAsync(config) {
        return await this.postAsync(`${this.baseUrl}/attendance-config`, config);
    }

    // Salary calculation with attendance
    async calculateSalaryWithAttendanceAsync(userId, month, year) {
        return await this.getAsync(`${this.baseUrl}/salary-attendance?userId=${userId}&month=${month}&year=${year}`);
    }

    // Employee Shift Management
    async assignEmployeeShiftAsync(userId, shiftStart, shiftEnd, effectiveFrom) {
        return await this.postAsync(`${this.baseUrl}/shift`, { userId, shiftStart, shiftEnd, effectiveFrom });
    }
    async getCurrentEmployeeShiftAsync(userId, date) {
        return await this.getAsync(`${this.baseUrl}/shift?userId=${userId}&date=${date}`);
    }
    async getEmployeeShiftHistoryAsync(userId) {
        return await this.getAsync(`${this.baseUrl}/shift?userId=${userId}&history=true`);
    }
}

export default new HRMSService(); 