import Database from "../db-config/database";
import { EmployeeSalary, SalaryComponent, SalarySheet, SalarySheetItem } from "../models";
import { HRMSRepository } from "./index";

export default class PayrollRepository {

    constructor(user) {
        this.salaryComponentTable = new Database(SalaryComponent, user);
        this.employeeSalaryTable = new Database(EmployeeSalary, user);
        this.salarySheetTable = new Database(SalarySheet, user);
        this.salarySheetItemTable = new Database(SalarySheetItem, user);
        this.hrmsRepository = new HRMSRepository(user);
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

    // Note: SalaryStructure is not a separate table
    // It's a JSON field in EmployeeSalary table
    async getAllSalaryStructuresAsync() {
        // Return empty array since this is not a separate table
        return [];
    }

    async getClassSalaryStructuresAsync(classId) {
        // Return empty structure since this is not a separate table
        const salaryComponents = await this.getAllSalaryComponentsAsync();
        return {
            salaryStructures: [],
            salaryComponents: salaryComponents
        };
    }

    async saveSalaryStructuresAsync(classId, model) {
        // This method is not applicable since SalaryStructure is not a separate table
        throw new Error("SalaryStructure is not a separate table - use EmployeeSalary instead");
    }

    async deleteSalaryStructureAsync(id) {
        // This method is not applicable since SalaryStructure is not a separate table
        throw new Error("SalaryStructure is not a separate table - use EmployeeSalary instead");
    }

    // Employee Salary Management
    async getEmployeeSalaryAsync(userId) {
        const employeeSalary = await this.employeeSalaryTable.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
        if (employeeSalary) {
            employeeSalary.salaryStructure = JSON.parse(employeeSalary.salaryStructure || '{}');
        }

        return employeeSalary;
    }

    async getEmployeeSalariesByIdsAsync(userIds) {
        const employeeSalaries = await this.employeeSalaryTable.fetchAsync({ "userId": { [Database.Operators.IN]: userIds } });
        for (let employeeSalary of employeeSalaries) {
            employeeSalary.salaryStructure = JSON.parse(employeeSalary.salaryStructure || '{}');
        }

        return employeeSalaries;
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

    // Salary Sheet Management
    async getAllSalarySheetsAsync() {
        return await this.salarySheetTable.fetchAsync();
    }

    async getSalarySheetAsync(id) {
        const salarySheet = await this.salarySheetTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
        if (salarySheet) {
            salarySheet.items = await this.salarySheetItemTable.fetchAsync({ "salarySheetId": { [Database.Operators.EQUALS]: id } });
        }

        return salarySheet;
    }

    async getSalarySheetByMonthAsync(month, year) {
        const salarySheet = await this.salarySheetTable.singleOrDefault({
            "month": { [Database.Operators.EQUALS]: month },
            "year": { [Database.Operators.EQUALS]: year }
        });
        if (salarySheet) {
            salarySheet.items = await this.salarySheetItemTable.fetchAsync({ "salarySheetId": { [Database.Operators.EQUALS]: salarySheet.id } });
        }

        return salarySheet;
    }

    async createSalarySheetAsync(month, year, employees) {

        const existingSalarySheet = await this.salarySheetTable.singleOrDefault({ "month": { [Database.Operators.EQUALS]: month }, "year": { [Database.Operators.EQUALS]: year } });
        if (existingSalarySheet) {
            throw new Error('Salary sheet if this month already exist');
        }

        let totalAmount = 0;
        let salarySheetsItems = [];
        let employeeSalaries = await this.getEmployeeSalariesByIdsAsync(employees.map(emp => emp.id));

        for (const employee of employees) {
            const employeeSalary = employeeSalaries.find(emp => emp.userId == employee.id);
            if (employeeSalary) {
                const salaryStructure = employeeSalary.salaryStructure || {};
                const allowances = salaryStructure.allowances || [];
                const deductions = salaryStructure.deductions || [];
                const bonuses = salaryStructure.bonuses || [];

                // Get attendance data for this employee
                const attendanceData = await this.hrmsRepository.calculateSalaryWithAttendanceAsync(
                    employee.id, 
                    month, 
                    year
                );

                // Calculate attendance-based salary adjustments
                const attendancePercentage = attendanceData.attendancePercentage / 100;
                const presentDays = attendanceData.presentDays;
                const absentDays = attendanceData.absentDays;
                const totalWorkingDays = attendanceData.totalWorkingDays;

                // Calculate basic salary based on attendance
                const basicSalaryPerDay = (+employeeSalary.basicSalary || 0) / 30; // Assuming 30 days per month
                const basicSalary = basicSalaryPerDay * presentDays;

                // Calculate allowances based on attendance
                const totalAllowances = allowances.reduce((sum, item) => {
                    const allowanceAmount = +item.amount || 0;
                    return sum + (allowanceAmount * attendancePercentage);
                }, 0);

                // Deductions remain the same (not affected by attendance)
                const totalDeductions = deductions.reduce((sum, item) => sum + (+item.amount || 0), 0);

                // Bonuses remain the same (not affected by attendance)
                const totalBonuses = bonuses.reduce((sum, item) => sum + (+item.amount || 0), 0);

                // Calculate total and net salary
                const totalSalary = basicSalary + totalAllowances + totalBonuses;
                const netSalary = totalSalary - totalDeductions;

                // Prepare attendance data for storage
                const attendanceInfo = {
                    presentDays: presentDays,
                    absentDays: absentDays,
                    totalWorkingDays: totalWorkingDays,
                    attendancePercentage: attendanceData.attendancePercentage,
                    lateDays: attendanceData.lateDays
                };

                salarySheetsItems.push({
                    userId: employee.id,
                    basicSalary: basicSalary,
                    allowances: JSON.stringify(allowances.map(a => ({ ...a, amount: a.amount * attendancePercentage }))),
                    deductions: JSON.stringify(deductions),
                    bonuses: JSON.stringify(bonuses),
                    totalSalary: totalSalary,
                    netSalary: netSalary,
                    status: 'PENDING',
                    attendanceData: JSON.stringify(attendanceInfo)
                });

                totalAmount += netSalary;
            }
        }

        const salarySheetData = {
            month: month,
            year: year,
            status: 'DRAFT',
            totalAmount: totalAmount,
            type: 'ATTENDANCE_BASED'
        };

        const salarySheetId = await this.salarySheetTable.insertAsync(salarySheetData);
        salarySheetsItems.forEach(salarySheetItem => {
            salarySheetItem.salarySheetId = salarySheetId;
        });

        await this.salarySheetItemTable.insertBulkAsync(salarySheetsItems);
        return salarySheetId;
    }

    async approveSalarySheetAsync(id, approvedBy) {
        const salarySheet = await this.getSalarySheetAsync(id);
        if (salarySheet && salarySheet.status === 'DRAFT') {
            // Update salary sheet status
            await this.salarySheetTable.updateAsync(id, {
                status: 'APPROVED',
                approvedBy: approvedBy,
                approvedOn: this.salarySheetTable.currentDateTimeString()
            });

            // Update all items status
            this.salarySheetItemTable.updateBulkAsync(salarySheet.items.map(item => { return { id: item.id, status: 'APPROVED' } }))

            return true;
        }

        return false;
    }

    async processSalaryPaymentAsync(id) {
        const salarySheet = await this.getSalarySheetAsync(id);
        if (salarySheet && salarySheet.status === 'APPROVED') {
            // Update salary sheet status
            await this.salarySheetTable.updateAsync(id, {
                status: 'PAID',
                processedOn: this.salarySheetTable.currentDateTimeString()
            });

            // Update all items status
            this.salarySheetItemTable.updateBulkAsync(salarySheet.items.map(item => { return { id: item.id, status: 'PAID' } }))

            return true;
        }

        return false;
    }

    async deleteSalarySheetAsync(id) {
        // Delete salary sheet items first
        await this.salarySheetItemTable.deleteBulkByFilterAsync({ "salarySheetId": { [Database.Operators.EQUALS]: id } });
        // Delete salary sheet
        return await this.salarySheetTable.deleteAsync(id);
    }

    // Attendance-based Salary Calculation
    async createAttendanceBasedSalarySheetAsync(month, year) {
        const existingSalarySheet = await this.salarySheetTable.singleOrDefault({ 
            "month": { [Database.Operators.EQUALS]: month }, 
            "year": { [Database.Operators.EQUALS]: year } 
        });
        
        if (existingSalarySheet) {
            throw new Error('Salary sheet for this month already exists');
        }

        // Get all employees with salary structures
        const employeeSalaries = await this.employeeSalaryTable.fetchAsync();
        let totalAmount = 0;
        let salarySheetsItems = [];

        for (const employeeSalary of employeeSalaries) {
            // Get attendance data for this employee
            const attendanceData = await this.hrmsRepository.calculateSalaryWithAttendanceAsync(
                employeeSalary.userId, 
                month, 
                year
            );

            if (employeeSalary.salaryStructure) {
                const salaryStructure = JSON.parse(employeeSalary.salaryStructure);
                const allowances = salaryStructure.allowances || [];
                const deductions = salaryStructure.deductions || [];
                const bonuses = salaryStructure.bonuses || [];

                // Calculate attendance-based salary
                const attendancePercentage = attendanceData.attendancePercentage / 100;
                const basicSalary = (+employeeSalary.basicSalary || 0) * attendancePercentage;
                
                const totalAllowances = allowances.reduce((sum, item) => sum + (+item.amount || 0), 0) * attendancePercentage;
                const totalDeductions = deductions.reduce((sum, item) => sum + (+item.amount || 0), 0);
                const totalBonuses = bonuses.reduce((sum, item) => sum + (+item.amount || 0), 0);

                const totalSalary = basicSalary + totalAllowances + totalBonuses;
                const netSalary = totalSalary - totalDeductions;

                // Prepare attendance data for storage
                const attendanceInfo = {
                    presentDays: attendanceData.presentDays,
                    absentDays: attendanceData.absentDays,
                    totalWorkingDays: attendanceData.totalWorkingDays,
                    attendancePercentage: attendanceData.attendancePercentage,
                    lateDays: attendanceData.lateDays
                };

                salarySheetsItems.push({
                    userId: employeeSalary.userId,
                    basicSalary: basicSalary,
                    allowances: JSON.stringify(allowances.map(a => ({ ...a, amount: a.amount * attendancePercentage }))),
                    deductions: JSON.stringify(deductions),
                    bonuses: JSON.stringify(bonuses),
                    totalSalary: totalSalary,
                    netSalary: netSalary,
                    status: 'PENDING',
                    attendanceData: JSON.stringify(attendanceInfo)
                });

                totalAmount += netSalary;
            }
        }

        const salarySheetData = {
            month: month,
            year: year,
            status: 'DRAFT',
            totalAmount: totalAmount,
            type: 'ATTENDANCE_BASED'
        };

        const salarySheetId = await this.salarySheetTable.insertAsync(salarySheetData);
        salarySheetsItems.forEach(salarySheetItem => {
            salarySheetItem.salarySheetId = salarySheetId;
        });

        await this.salarySheetItemTable.insertBulkAsync(salarySheetsItems);
        return salarySheetId;
    }
}
