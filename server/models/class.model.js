export class Class {
    static Columns = ["id", "tenantId", "identifier", "name", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Section {
    static Columns = ["id", "tenantId", "classId", "name", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}