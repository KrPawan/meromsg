export class Guardian {
    static TableName = "Guardian";
    static Columns = ["id", "tenantId", "firstName", "lastName", "email", "phoneNumber", "currentAddress", "permanentAddress", "invitationStatus", "accountStatus", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class GuardianBasicDetailsView {
    static TableName = "GuardianBasicDetailsView";
    static Columns = ["userId", "tenantId", "firstName", "lastName", "orgId", "orgFullName", "orgShortName", "orgFullAddress", "currency", "calendarType", "weekends"];
    static PrimaryKey = "userId";
}