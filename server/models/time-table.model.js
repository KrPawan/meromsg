export class TimeTable {
    static TableName = "TimeTable";
    static Columns = ["id", "tenantId", "classId", "sectionId", "day", "periodId", "subjectId", "facultyId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}