import BaseService from "./base.service";

class PayrollService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/payroll';
    }

    async getAllSalaryComponentsAsync() {
        return await this.getAsync(this.baseUrl + `?type=component`);
    }

    async saveSalaryComponentAsync(model) {
        return await this.postAsync(this.baseUrl + `?type=component`, model);
    }

    async updateSalaryComponentAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?type=component&id=${id}`, model);
    }

    async deleteSalaryComponentAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?type=component&id=${id}`);
    }

    async getAllSalaryStructuresAsync() {
        return await this.getAsync(this.baseUrl + `?type=structure`);
    }

    async getClassSalaryStructuresAsync(classId) {
        return await this.getAsync(this.baseUrl + `?type=structure&classId=${classId}`);
    }

    async saveSalaryStructuresAsync(classId, model) {
        return await this.postAsync(this.baseUrl + `?type=structure&classId=${classId}`, model);
    }

    async deleteSalaryStructureAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?type=structure&id=${id}`);
    }

    // Employee Salary Management
    async getEmployeeSalaryAsync(userId) {
        return await this.getAsync(this.baseUrl + `?type=employee-salary&userId=${userId}`);
    }

    async saveEmployeeSalaryAsync(userId, salaryData) {
        return await this.postAsync(this.baseUrl + `?type=employee-salary&userId=${userId}`, salaryData);
    }

    async updateEmployeeSalaryAsync(userId, salaryData) {
        return await this.putAsync(this.baseUrl + `?type=employee-salary&userId=${userId}`, salaryData);
    }


}

export default PayrollService = new PayrollService();