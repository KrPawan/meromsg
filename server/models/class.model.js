export class Class {
    static TableName = "Class";
    static Columns = ["id", "tenantId", "identifier", "name", "noOfPeriods", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Section {
    static TableName = "Section";
    static Columns = ["id", "tenantId", "classId", "name", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Subject {
    static TableName = "Subject";
    static Columns = ["id", "tenantId", "classId", "name", "bookName", "bookPublication", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class StudentShiftConfig {
    static TableName = "StudentShiftConfig";
    static Columns = ["id", "tenantId", "name", "startTime", "endTime", "effectiveFrom", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class ClassShiftOverride {
    static TableName = "ClassShiftOverride";
    static Columns = ["id", "tenantId", "classId", "shiftId", "startTime", "endTime", "effectiveFrom", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
