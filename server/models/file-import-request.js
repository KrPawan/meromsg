export class ExcelImportRequest {
    static TableName = "ExcelImportRequest";
    static Columns = ["id", "tenantId", "fileName", "importType", "headers", "records","status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
