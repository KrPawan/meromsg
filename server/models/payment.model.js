export class Payment {
    static TableName = "Payment";
    static Columns = ["id", "tenantId", "receiptNumber", "fiscalYearId", "billId", "amount", "paidBy", "paidOn", "paymentMethod", "transactionId", "recievedBy", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class PaymentView {
    static TableName = "PaymentView";
    static Columns = ["id", "tenantId", "receiptNumber", "fiscalYearId", "billId", "billNumber", "amount", "paidBy", "paidOn", "paymentMethod", "transactionId", "recievedBy"];
    static PrimaryKey = "id";
}