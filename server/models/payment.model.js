export class Payment {
    static TableName = "Payment";
    static Columns = ["id", "tenantId", "receiptNumber", "fiscalYearId", "billId", "amount", "paidBy", "paidOn", "paymentMethod", "transactionId", "recievedBy", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}