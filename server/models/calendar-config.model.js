export class CalendarConfig {
    static TableName = "CalendarConfig";
    static Columns = ["id", "tenantId", "calendarType", "isActive", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 