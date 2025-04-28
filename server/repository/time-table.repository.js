import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { TimeTable } from "../models/time-table.model";

export default class TimeTableRepository {

    constructor(user) {
        this.timeTableDb = new Database("TimeTable", TimeTable, user);
    }

    async getTimeTablesAsync(classId) {
        return await this.timeTableDb.singleOrDefault({ "classId": { [Constants.EQUALS]: classId } });
    }

    async getAllTimeTablesAsync() {
        return await this.timeTableDb.fetchAsync();
    }

    async saveTimeTablesAsync(classId, sectionId, timeTables) {
        timeTables.forEach(tt => {
            tt.classId = classId;
            tt.sectionId = sectionId;
        })

        await this.timeTableDb.insertBulkAsync(timeTables);
    }

    async updateTimeTablesAsync(timeTables) {
        await this.timeTableDb.updateBulkAsync(timeTables);
    }

    async deleteTimeTableAsync(classId) {
        const timeTables = await this.timeTableDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });
        return await this.timeTableDb.deleteBulkByIdsAsync(timeTables.map(sec => sec.id));
    }
}
