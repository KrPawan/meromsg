export class AcademicDetails {
    static TableName = "AcademicDetails";
    static Columns = ["id", "tenantId", "noOfPeriods", "classCapacity", "academicYearId", "attendance", "weekends", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class AcademicYear {
    static TableName = "AcademicYear";
    static Columns = ["id", "tenantId", "name", "startDate", "endDate", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 