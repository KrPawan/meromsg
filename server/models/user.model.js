export class User {
    static TableName = "User";
    static Columns = ["id", "tenantId", "firstName", "lastName", "email", "phoneNumber", "dateOfBirth", "dateOfJoining", "emergencyContact", "currentAddress", "permanentAddress", "designationId", "departmentId", "locationId", "educationDetails", "experienceDetails", "invitationStatus", "accountStatus", "imageUrl", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class UserRole {
    static TableName = "UserRole";
    static Columns = ["id", "tenantId", "name", "description", "permissions", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class UserRoleMapping {
    static TableName = "UserRoleMapping";
    static Columns = ["id", "tenantId", "userId", "userRoleId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class UserBasicDetailsView {
    static TableName = "UserBasicDetailsView";
    static Columns = ["userId", "tenantId", "firstName", "lastName", "imageUrl", "permissions", "orgId", "orgFullName", "orgShortName", "orgFullAddress", "currency", "calendarType", "noOfPeriods", "weekends"];
    static PrimaryKey = "userId";
}


export class AccountVerificationRequest {
    static TableName = "AccountVerificationRequest";
    static Columns = ["id", "tenantId", "userId", "identifier", "userType", "actionType", "expiresIn", "createdBy", "createdOn"];
    static PrimaryKey = "id";
}
