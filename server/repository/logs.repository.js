import Database from "../db-config/database";
import { ErrorLogs } from "../models";

export default class LogsRepository {

    constructor(user) {
        this.errorLogsTable = new Database(ErrorLogs, user);
    }

    async saveErrorLog(errorLog) {
        return await this.errorLogsTable.insertAsync(errorLog);
    }
}
