export class Class {
    static TableName = "Class";
    static Columns = ["id", "tenantId", "identifier", "name", "noOfPeriods", "regNoConfig", "createdBy", "createdOn", "updatedBy", "updatedOn"];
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

export class RollNumberConfiguration {
    static TableName = "RollNumberConfiguration";
    static Columns = ["id", "tenantId", "classId", "prefix", "suffix", "startingNumber", "lastUsedNumber", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}