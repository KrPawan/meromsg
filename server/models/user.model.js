export class User {
    static Columns = ["id", "tenantId", "firstName", "lastName", "email", "phoneNumber", "dateOfBirth", "qualification", "experience", "dateOfJoining", "specilization", "emergencyContact", "currentAddress", "permanentAddress", "invitationStatus", "accountStatus", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class AccountVerificationRequest {
    static Columns = ["id", "tenantId", "userId", "identifier", "userType", "actionType", "expiresIn", "createdBy", "createdOn"];
    static PrimaryKey = "id";
}