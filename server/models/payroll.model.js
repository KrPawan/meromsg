export class SalaryComponent {
    static TableName = "SalaryComponent";
    static Columns = ["id", "tenantId", "name", "componentType", "calculationType", "value", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

// Note: SalaryStructure is not a separate table
// It's a JSON field in EmployeeSalary table called 'salaryStructure'

export class EmployeeSalary {
    static TableName = "EmployeeSalary";
    static Columns = ["id", "tenantId", "userId", "basicSalary", "salaryStructure", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class SalarySheet {
    static TableName = "SalarySheet";
    static Columns = ["id", "tenantId", "month", "year", "status", "totalAmount", "approvedBy", "approvedOn", "generatedOn", "processedOn", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class SalarySheetItem {
    static TableName = "SalarySheetItem";
    static Columns = ["id", "tenantId", "salarySheetId", "userId", "basicSalary", "allowances", "deductions", "bonuses", "totalSalary", "netSalary", "status", "attendanceData", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}