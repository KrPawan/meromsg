import Database from "../db-config/database";
import { IdCardConfig } from "../models/idcard-config.model";

export default class IdCardConfigRepository {
    constructor(user) {
        this.idCardConfigTable = new Database(IdCardConfig, user);
    }

    async getConfigAsync() {
        return await this.idCardConfigTable.singleOrDefault();
    }

    async saveOrUpdateConfigAsync(config, user) {
        let existing = await this.idCardConfigTable.singleOrDefault();
        if (existing) {
            return await this.idCardConfigTable.updateAsync(existing.id, { config: JSON.stringify(config) });
        } else {
            return await this.idCardConfigTable.insertAsync({ config: JSON.stringify(config) });
        }
    }
} 