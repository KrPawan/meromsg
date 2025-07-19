import Database from "../db-config/database";
import { DutySheet } from "../models";

export default class DutySheetRepository {

    constructor(user) {
        this.dutySheetTable = new Database(DutySheet, user);
    }

    async getDutySheetsByUserIdAsync(userId) {
        return await this.dutySheetTable.fetchAsync({ 
            "userId": { [Database.Operators.EQUALS]: userId },
            "isActive": { [Database.Operators.EQUALS]: true }
        });
    }

    async getDutySheetByIdAsync(id) {
        return await this.dutySheetTable.singleOrDefault({ 
            "id": { [Database.Operators.EQUALS]: id } 
        });
    }

    async saveDutySheetAsync(dutySheet) {
        return await this.dutySheetTable.insertAsync(dutySheet);
    }

    async updateDutySheetAsync(dutySheet) {
        return await this.dutySheetTable.updateAsync(dutySheet);
    }

    async deleteDutySheetAsync(id) {
        return await this.dutySheetTable.deleteByIdAsync(id);
    }

    async getDutySheetsByDayAsync(userId, day) {
        return await this.dutySheetTable.fetchAsync({ 
            "userId": { [Database.Operators.EQUALS]: userId },
            "day": { [Database.Operators.EQUALS]: day },
            "isActive": { [Database.Operators.EQUALS]: true }
        });
    }

    async getDutySheetsByPeriodAsync(userId, periodId) {
        return await this.dutySheetTable.fetchAsync({ 
            "userId": { [Database.Operators.EQUALS]: userId },
            "periodId": { [Database.Operators.EQUALS]: periodId },
            "isActive": { [Database.Operators.EQUALS]: true }
        });
    }
} 