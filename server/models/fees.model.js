export class FeeComponent {
    static TableName = "FeeComponent";
    static Columns = ["id", "tenantId", "name", "payFrequency", "amount", "occurances", "isApplicableForAll", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class FeeStructure {
    static TableName = "FeeStructure";
    static Columns = ["id", "tenantId", "feeComponentId", "classId", "name", "payFrequency", "amount", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}