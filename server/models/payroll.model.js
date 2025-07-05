export class SalaryComponent {
    static TableName = "SalaryComponent";
    static Columns = ["id", "tenantId", "name", "componentType", "calculationType", "value", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class SalaryStructure {
    static TableName = "SalaryStructure";
    static Columns = ["id", "tenantId", "userId", "feeComponentId", "classId", "name", "payFrequency", "amount", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class EmployeeSalary {
    static TableName = "EmployeeSalary";
    static Columns = ["id", "tenantId", "userId", "basicSalary", "salaryStructure", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}