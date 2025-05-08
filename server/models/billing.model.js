export class Billing {
    static TableName = "Billing";
    static Columns = ["id", "tenantId", "studentId", "totalAmount", "status", "generatedOn", "feeComponents", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
