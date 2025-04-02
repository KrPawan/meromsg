export class UserRole {
    static Columns = ["id", "tenantId", "name", "description", "permissions", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class UserRoleMapping {
    static Columns = ["id", "tenantId", "userId", "userRoleId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}