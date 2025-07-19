export class DutySheet {
    static TableName = "DutySheet";
    static Columns = ["id", "tenantId", "userId", "day", "periodId", "dutyType", "location", "description", "isActive", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 