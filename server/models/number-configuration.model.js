export class RollNumberConfiguration {
    static TableName = "RollNumberConfiguration";
    static Columns = ["id", "tenantId", "classId", "prefix", "suffix", "startingNumber", "lastUsedNumber", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class BillNumberConfiguration {
    static TableName = "BillNumberConfiguration";
    static Columns = ["id", "tenantId", "prefix", "suffix", "startingNumber", "lastUsedNumber", "resetsOn", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class ReceiptNumberConfiguration {
    static TableName = "ReceiptNumberConfiguration";
    static Columns = ["id", "tenantId", "prefix", "suffix", "startingNumber", "lastUsedNumber", "resetsOn", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}