export class Org {
    static TableName = "Org";
    static Columns = ["id", "tenantId", "fullName", "shortName", "establishedOn", "registrationNumber", "contactNumber", "fullAddress", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class FiscalYearDetail {
    static TableName = "FiscalYearDetail";
    static Columns = ["id", "tenantId", "name", "startDate", "endDate", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

