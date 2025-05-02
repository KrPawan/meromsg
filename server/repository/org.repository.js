import Database from "../db-config/database";
import { Org } from "../models/org.model";

export default class OrgRepository {

    constructor(user) {
        this.orgDb = new Database("Org", Org, user);
    }

    async getOrgAsync(tenantId) {
        return await this.orgDb.singleOrDefault({ "tenantId": { [Database.Operators.EQUALS]: tenantId } });
    }

    async updateOrgAsync(orgId, org) {
        await this.orgDb.updateAsync(orgId, org);
        return true;
    }
}
