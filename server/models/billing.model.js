export class Billing {
    static TableName = "Billing";
    static Columns = ["id", "tenantId", "studentId", "feeComponents", "previousDues", "subTotal", "discountAmount", "previousBillDues", "totalAmount", "note", "amountReceived", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
