import Database from "../db-config/database";
import { RollNumberConfiguration } from "../models";

export default class RollNumberConfigurationRepository {

    constructor(user) {
        this.rollNumberConfigurationTable = new Database(RollNumberConfiguration, user);
    }

    async getRollNumberConfigurationAsync(classId) {
        const config = await this.rollNumberConfigurationTable.singleOrDefault({ "classId": { [Database.Operators.EQUALS]: classId } });
        if (!config)
            return { classId: classId, prefix: '', suffix: '', startingNumber: 1, lastUsedNumber: '' };

        return config
    }

    async saveRollNumberConfigurationAsync(rollNumberConfiguration) {
        return await this.rollNumberConfigurationTable.insertAsync(rollNumberConfiguration);
    }

    async updateRollNumberConfigurationAsync(id, rollNumberConfiguration) {
        return await this.rollNumberConfigurationTable.updateAsync(id, rollNumberConfiguration);
    }

    async updateLastUsedNumberAsync(id, rollNumberConfiguration) {
        console.log(rollNumberConfiguration)
        if (!id) {
            this.saveRollNumberConfigurationAsync(rollNumberConfiguration);
        } else {
            const updatedRollNumberConfiguration = {
                lastUsedNumber: rollNumberConfiguration.lastUsedNumber
            }

            return await this.updateRollNumberConfigurationAsync(id, updatedRollNumberConfiguration);
        }
    }

    getNextRollNumberFromConfiguration(rollNumberConfiguration) {
        if (!rollNumberConfiguration.lastUsedNumber)
            rollNumberConfiguration.lastUsedNumber = rollNumberConfiguration.startingNumber - 1;

        return `${rollNumberConfiguration.prefix}${rollNumberConfiguration.lastUsedNumber + 1}${rollNumberConfiguration.suffix}`;
    }
}
