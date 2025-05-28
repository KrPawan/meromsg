import Database from "../db-config/database";
import { FiscalYearDetail, Org } from "../models";

export default class OrgRepository {

    constructor(user) {
        this.orgTable = new Database(Org, user);
        this.fiscalYearDetailTable = new Database(FiscalYearDetail, user);
    }

    async getOrgAsync(tenantId) {
        return await this.orgTable.singleOrDefault({ "tenantId": { [Database.Operators.EQUALS]: tenantId } });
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
        console.log(this.fiscalYearDetailTable.compareFromNow(fiscalYearDetail.endDate))
        if (this.fiscalYearDetailTable.compareFromNow(fiscalYearDetail.endDate) != 1) {
            fiscalYearDetail.status = 'completed';
        } else {
            fiscalYearDetail.status = 'current';
        }

        console.log(fiscalYearDetail)

        return await this.fiscalYearDetailTable.updateAsync(id, fiscalYearDetail);
    }
}
