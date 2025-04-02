export class OAuthUser {
    static Columns = ["id", "tenantId", "userId", "name", "email", "hashedPassword", "phoneNumber", "userType", "status"];
    static PrimaryKey = "id";
}