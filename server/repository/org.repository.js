import Database from "../db-config/database";
import { Department, Designation, FiscalYearDetail, Location, Org } from "../models";

export default class OrgRepository {

    constructor(user) {
        this.orgTable = new Database(Org, user);
        this.fiscalYearDetailTable = new Database(FiscalYearDetail, user);
        this.designationTable = new Database(Designation, user);
        this.departmentTable = new Database(Department, user);
        this.locationTable = new Database(Location, user);
    }
    async getOrgAsync(tenantId) {
        console.log(tenantId);
        let org = await this.orgTable.singleOrDefault({ "tenantId": { [Database.Operators.EQUALS]: tenantId } });
        console.log(org);
        return org;
    }

    async updateOrgAsync(orgId, org) {
        return await this.orgTable.updateAsync(orgId, org);
    }

    async getCurrentFiscalYearDetailAsync() {
        let fiscalYearDetail = await this.fiscalYearDetailTable.singleOrDefault({ "status": { [Database.Operators.EQUALS]: "current" } });
        if (fiscalYearDetail) {
            if (this.fiscalYearDetailTable.compareFromNow(fiscalYearDetail.endDate) != 1) {
                fiscalYearDetail.status = 'completed';
                await this.fiscalYearDetailTable.updateAsync(fiscalYearDetail.id, fiscalYearDetail);
            }
        }

        return fiscalYearDetail;
    }

    async saveFiscalYearDetailAsync(fiscalYearDetail) {
        if (this.fiscalYearDetailTable.compareFromNow(fiscalYearDetail.endDate) != 1) {
            fiscalYearDetail.status = 'completed';
        } else {
            fiscalYearDetail.status = 'current';
        }

        return await this.fiscalYearDetailTable.insertAsync(fiscalYearDetail);
    }

    async updateFiscalYearDetailAsync(id, fiscalYearDetail) {
        if (this.fiscalYearDetailTable.compareFromNow(fiscalYearDetail.endDate) != 1) {
            fiscalYearDetail.status = 'completed';
        } else {
            fiscalYearDetail.status = 'current';
        }

        return await this.fiscalYearDetailTable.updateAsync(id, fiscalYearDetail);
    }

    async getAllDesignationsAsync() {
        return await this.designationTable.fetchAsync();
    }

    async saveDesignationAsync(designation) {
        return await this.designationTable.insertAsync(designation);
    }

    async updateDesignationAsync(id, designation) {
        return await this.designationTable.updateAsync(id, designation);
    }

    async deleteDesignationAsync(id) {
        return await this.designationTable.deleteAsync(id);
    }

    async getAllDepartmentsAsync() {
        return await this.departmentTable.fetchAsync();
    }

    async saveDepartmentAsync(department) {
        return await this.departmentTable.insertAsync(department);
    }

    async updateDepartmentAsync(id, department) {
        return await this.departmentTable.updateAsync(id, department);
    }

    async deleteDepartmentAsync(id) {
        return await this.departmentTable.deleteAsync(id);
    }

    async getAllLocationsAsync() {
        return await this.locationTable.fetchAsync();
    }

    async saveLocationAsync(location) {
        return await this.locationTable.insertAsync(location);
    }

    async updateLocationAsync(id, location) {
        return await this.locationTable.updateAsync(id, location);
    }

    async deleteLocationAsync(id) {
        return await this.locationTable.deleteAsync(id);
    }
}
