export class Class {
    static Columns = ["id", "tenantId", "identifier", "name", "noOfPeriods", "regNoConfig", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Section {
    static Columns = ["id", "tenantId", "classId", "name", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Subject {
    static Columns = ["id", "tenantId", "classId", "name", "bookName", "bookPublication", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}