export class Org {
    static TableName = "Org";
    static Columns = ["id", "tenantId", "fullName", "shortName", "establishedOn", "registrationNumber", "contactNumber", "fullAddress", "logoUrl", "currency", "calendarType", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class FiscalYearDetail {
    static TableName = "FiscalYearDetail";
    static Columns = ["id", "tenantId", "name", "startDate", "endDate", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Designation {
    static TableName = "Designation";
    static Columns = ["id", "tenantId", "name", "description", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Location {
    static TableName = "Location";
    static Columns = ["id", "tenantId", "name", "description", "streetAddress", "city", "state", "postalCode", "country", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class Department {
    static TableName = "Department";
    static Columns = ["id", "tenantId", "name", "description", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
