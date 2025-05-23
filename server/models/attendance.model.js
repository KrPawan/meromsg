export class AttendanceLogs {
    static TableName = "AttendanceLogs";
    static Columns = ["id", "tenantId", "year", "month", "day", "studentId", "classId", "sectionId", "periodId", "subjectId", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
