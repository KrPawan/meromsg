export class Payment {
    static TableName = "Payment";
    static Columns = ["id", "tenantId", "studentId", "subTotal", "discount", "total", "paidOn", "paymentMethod", "note", "transactionId", "recievedBy", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class PaymentDetails {
    static TableName = "PaymentDetails";
    static Columns = ["id", "tenantId", "billId", "paymentId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
