export class ErrorLogs {
    static TableName = "ErrorLogs";
    static Columns = ["id", "tenantId", "method", "url", "exception", "createdBy", "createdOn"];
    static PrimaryKey = "id";
}
