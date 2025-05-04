export class FeeComponent {
    static Columns = ["id", "tenantId", "name", "payFrequency", "amount", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class FeeStructure {
    static Columns = ["id", "tenantId", "feeComponentId", "classId", "name", "payFrequency", "amount", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}