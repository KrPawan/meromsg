import Database from "../db-config/database";
import { SalaryComponent, SalaryStructure, EmployeeSalary } from "../models";

export default class PayrollRepository {

    constructor(user) {
        this.salaryComponentTable = new Database(SalaryComponent, user);
        this.salaryStructureTable = new Database(SalaryStructure, user);
        this.employeeSalaryTable = new Database(EmployeeSalary, user);
    }

    async getAllSalaryComponentsAsync() {
        return await this.salaryComponentTable.fetchAsync();
    }

    async saveSalaryComponentAsync(model) {
        return await this.salaryComponentTable.insertAsync(model);
    }

    async updateSalaryComponentAsync(id, model) {
        return await this.salaryComponentTable.updateAsync(id, model);
    }

    async deleteSalaryComponentAsync(id) {
        return await this.salaryComponentTable.deleteAsync(id);
    }

    async getAllSalaryStructuresAsync() {
        return await this.salaryStructureTable.fetchAsync();
    }

    async getClassSalaryStructuresAsync(classId) {
        const salaryStructures = await this.salaryStructureTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        const salaryComponents = await this.getAllSalaryComponentsAsync();
        return {
            salaryStructures: salaryStructures,
            salaryComponents: salaryComponents
        };
    }

    async saveSalaryStructuresAsync(classId, model) {
        return await this.salaryStructureTable.insertAsync(model);
    }

    async deleteSalaryStructureAsync(id) {
        return await this.salaryStructureTable.deleteAsync(id);
    }

    // Employee Salary Management
    async getEmployeeSalaryAsync(userId) {
        const employeeSalary = await this.employeeSalaryTable.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
        if (employeeSalary) {
            employeeSalary.salaryStructure = JSON.parse(employeeSalary.salaryStructure || '{}');
        }
        return employeeSalary;
    }

    async saveEmployeeSalaryAsync(userId, salaryData) {
        const existingSalary = await this.getEmployeeSalaryAsync(userId);
        
        const salaryStructure = {
            basicSalary: salaryData.basicSalary,
            allowances: salaryData.allowances.filter(a => a.isActive),
            deductions: salaryData.deductions.filter(d => d.isActive),
            bonuses: salaryData.bonuses.filter(b => b.isActive),
            totalSalary: salaryData.totalSalary,
            netSalary: salaryData.netSalary
        };

        const employeeSalaryData = {
            userId: userId,
            basicSalary: salaryData.basicSalary,
            salaryStructure: JSON.stringify(salaryStructure)
        };

        if (existingSalary) {
            return await this.employeeSalaryTable.updateAsync(existingSalary.id, employeeSalaryData);
        } else {
            return await this.employeeSalaryTable.insertAsync(employeeSalaryData);
        }
    }

    async updateEmployeeSalaryAsync(userId, salaryData) {
        return await this.saveEmployeeSalaryAsync(userId, salaryData);
    }


}
