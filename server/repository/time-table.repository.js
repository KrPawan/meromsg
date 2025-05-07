import Database from "../db-config/database";
import { TimeTable } from "../models";

export default class TimeTableRepository {

    constructor(user) {
        this.timeTableTable = new Database(TimeTable, user);
    }

    async getTimeTablesAsync(classId) {
        return await this.timeTableTable.singleOrDefault({ "classId": { [Database.Operators.EQUALS]: classId } });
    }

    async getAllTimeTablesAsync() {
        return await this.timeTableTable.fetchAsync();
    }

    async saveTimeTablesAsync(classId, sectionId, timeTables) {
        timeTables.forEach(tt => {
            tt.classId = classId;
            tt.sectionId = sectionId;
        })

        await this.timeTableTable.insertBulkAsync(timeTables);
    }

    async updateTimeTablesAsync(timeTables) {
        await this.timeTableTable.updateBulkAsync(timeTables);
    }

    async deleteTimeTableAsync(classId) {
        const timeTables = await this.timeTableTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        return await this.timeTableTable.deleteBulkByIdsAsync(timeTables.map(sec => sec.id));
    }
}
