export class FeePayment {
    static TableName = "FeePayment";
    static Columns = ["id", "tenantId", "studentId", "classId", "subTotal", "discount", "total", "paidOn", "feeComponents", "recievedBy", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
