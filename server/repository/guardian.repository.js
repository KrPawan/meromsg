import Database from "../db-config/database";
import { GuardianBasicDetailsView } from "../models";

export default class GuardianRepository {

    constructor(user) {
        this.guardianBasicDetailsView = new Database(GuardianBasicDetailsView, user);
    }

    async getGuardianBasicDetailsAsync(userId) {
        return await this.guardianBasicDetailsView.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
    }

    async saveGuardianAsync(guardian) {

    }

    async updateGuardianAsync(guardianId, guardian) {

    }
}
