import Database from "../db-config/database";
import { Org } from "../models";

export default class OrgRepository {

    constructor(user) {
        this.orgTable = new Database(Org, user);
    }

    async getOrgAsync(tenantId) {
        return await this.orgTable.singleOrDefault({ "tenantId": { [Database.Operators.EQUALS]: tenantId } });
    }

    async updateOrgAsync(orgId, org) {
        await this.orgTable.updateAsync(orgId, org);
        return true;
    }
}
