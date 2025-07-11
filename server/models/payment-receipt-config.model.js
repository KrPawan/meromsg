export class PaymentReceiptConfig {
    static TableName = "PaymentReceiptConfig";
    static Columns = ["id", "tenantId", "config", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 