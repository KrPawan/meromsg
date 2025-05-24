export class AcademicDetails {
    static TableName = "AcademicDetails";
    static Columns = ["id", "tenantId", "noOfPeriods", "classCapacity", "academicYear", "attendance", "weekends", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
