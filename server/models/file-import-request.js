export class ExcelImportRequest {
    static TableName = "ExcelImportRequest";
    static Columns = ["id", "tenantId", "fileName", "importType", "headers", "records", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
