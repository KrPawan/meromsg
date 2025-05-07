export class OAuthUser {
    static TableName = "OAuthUser";
    static Columns = ["id", "tenantId", "userId", "email", "hashedPassword", "phoneNumber", "userType", "status"];
    static PrimaryKey = "id";
}