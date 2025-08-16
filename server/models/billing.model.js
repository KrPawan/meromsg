export class Billing {
    static TableName = "Billing";
    static Columns = ["id", "tenantId", "billNumber", "fiscalYearId", "studentId", "feeComponents", "subTotal", "discountAmount", "previousBillDues", "totalAmount", "note", "amountReceived", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class BillDetails {
    static TableName = "BillDetails";
    static Columns = ["id", "tenantId", "billId", "feeComponentId", "name", "amount", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
