import BaseService from "./base.service";

class PayrollService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/payroll';
    }

    // Salary Components
    async getAllSalaryComponentsAsync() {
        return await this.getAsync(`${this.baseUrl}?type=component`);
    }

    async saveSalaryComponentAsync(model) {
        return await this.postAsync(`${this.baseUrl}?type=component`, model);
    }

    async updateSalaryComponentAsync(id, model) {
        return await this.putAsync(`${this.baseUrl}?type=component&id=${id}`, model);
    }

    async deleteSalaryComponentAsync(id) {
        return await this.deleteAsync(`${this.baseUrl}?type=component&id=${id}`);
    }

    // Salary Structures
    async getAllSalaryStructuresAsync() {
        return await this.getAsync(`${this.baseUrl}?type=structure`);
    }

    async getClassSalaryStructuresAsync(classId) {
        return await this.getAsync(`${this.baseUrl}?type=structure&classId=${classId}`);
    }

    async saveSalaryStructuresAsync(classId, data) {
        return await this.postAsync(`${this.baseUrl}?type=structure&classId=${classId}`, data);
    }

    async deleteSalaryStructureAsync(id) {
        return await this.deleteAsync(`${this.baseUrl}?type=structure&id=${id}`);
    }

    // Employee Salary
    async getEmployeeSalaryAsync(userId) {
        return await this.getAsync(`${this.baseUrl}?type=employee-salary&userId=${userId}`);
    }

    async getMySalaryAsync(userId) {
        return await this.getAsync(`${this.baseUrl}?type=my-salary`);
    }

    async saveEmployeeSalaryAsync(userId, salaryData) {
        return await this.postAsync(`${this.baseUrl}?type=employee-salary&userId=${userId}`, salaryData);
    }

    async updateEmployeeSalaryAsync(userId, salaryData) {
        return await this.putAsync(`${this.baseUrl}?type=employee-salary&userId=${userId}`, salaryData);
    }

    // Salary Sheets
    async getAllSalarySheets() {
        return await this.getAsync(`${this.baseUrl}?type=salary-sheets`);
    }

    async getSalarySheet(id) {
        return await this.getAsync(`${this.baseUrl}?type=salary-sheet&id=${id}`);
    }

    async getSalarySheetByMonth(month, year) {
        return await this.getAsync(`${this.baseUrl}?type=salary-sheet-by-month&month=${month}&year=${year}`);
    }

    async createSalarySheet(month, year, employees) {
        return await this.postAsync(`${this.baseUrl}?type=create-salary-sheet`, {
            month,
            year,
            employees
        });
    }

    async approveSalarySheet(id) {
        return await this.putAsync(`${this.baseUrl}?type=approve-salary-sheet&id=${id}`);
    }

    async processSalaryPayment(id) {
        return await this.putAsync(`${this.baseUrl}?type=process-salary-payment&id=${id}`);
    }

    async deleteSalarySheet(id) {
        return await this.deleteAsync(`${this.baseUrl}?type=salary-sheet&id=${id}`);
    }

    // Attendance-based Salary Calculation
    async calculateSalaryWithAttendanceAsync(userId, month, year) {
        return await this.getAsync(`${this.baseUrl}?type=salary-with-attendance&userId=${userId}&month=${month}&year=${year}`);
    }

    async createAttendanceBasedSalarySheet(month, year) {
        return await this.postAsync(`${this.baseUrl}?type=attendance-salary-sheet`, {
            month,
            year
        });
    }
}

export default PayrollService = new PayrollService();