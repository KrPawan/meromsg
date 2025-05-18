import Database from "../db-config/database";
import { RollNumberConfiguration } from "../models";

export default class RollNumberConfigurationRepository {

    constructor(user) {
        this.rollNumberConfigurationTable = new Database(RollNumberConfiguration, user);
    }

    async getRollNumberConfigurationAsync(classId) {
        return await this.rollNumberConfigurationTable.singleOrDefault({ "classId": { [Database.Operators.EQUALS]: classId } });
    }

    async saveRollNumberConfigurationAsync(rollNumberConfiguration) {
        return await this.rollNumberConfigurationTable.insertAsync(rollNumberConfiguration);
    }

    async updateRollNumberConfigurationAsync(id, rollNumberConfiguration) {
        return await this.rollNumberConfigurationTable.updateAsync(id, rollNumberConfiguration);
    }
}
