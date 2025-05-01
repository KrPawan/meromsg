export class User {
    static Columns = ["id", "tenantId", "firstName", "lastName", "email", "phoneNumber", "dateOfBirth", "qualification", "experience", "dateOfJoining", "specilization", "emergencyContact", "currentAddress", "permanentAddress", "invitationStatus", "accountStatus", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class UserRegistration {
    static Columns = ["id", "tenantId", "userId", "registrationKey", "userType", "expiresIn", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}