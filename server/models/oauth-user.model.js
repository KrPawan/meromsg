export class OAuthUser {
    static Columns = ["id", "tenantId", "userId", "email", "hashedPassword", "phoneNumber", "userType", "status"];
    static PrimaryKey = "id";
}