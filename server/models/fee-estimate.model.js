export class FeeEstimate {
    static TableName = "FeeEstimate";
    static Columns = ["id", "tenantId", "studentId", "year", "month", "totalAmount", "feeComponents", "status", "billId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
