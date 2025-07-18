export class FeeEstimate {
    static TableName = "FeeEstimate";
    static Columns = ["id", "tenantId", "studentId", "year", "month", "totalAmount", "feeComponents", "billId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class StudentFeeComponent {
    static TableName = "StudentFeeComponent";
    static Columns = ["id", "tenantId", "studentId", "feeComponentId", "amount", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 