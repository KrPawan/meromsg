-- Declare and assign a UUID to the variable
SET @newTenantId = UUID();
SET @email = 'admin@gmail.com';
SET @password = 'admin';

INSERT INTO Org (
    tenantId, fullName, shortName, establishedOn, registrationNumber, contactNumber, fullAddress, createdBy, createdOn, updatedBy, updatedOn
   )
   VALUES (
    @newTenantId, 'Nidhi Tech Labs', 'N.T.L', '01-01-1990', '98765678', '0987654321', 'Birgunj, Nepal', '0', NOW(), '0', NOW()
   );

-- Insert into User table
INSERT INTO User (
    tenantId, firstName, lastName, email, phoneNumber, dateOfBirth, dateOfJoining, emergencyContact, currentAddress, permanentAddress, 
    educationDetails, experienceDetails, invitationStatus, accountStatus, createdBy, createdOn, updatedBy, updatedOn
   )
   VALUES (
    @newTenantId, 'Admin', 'Kumar', @email, '0987654321', '1990-01-01', '2020-01-01', '0987654321', 'Nepal', 'Nepal',
    '[]', '[]', 1, 1, 0, NOW(), 0, NOW()
   );

-- Insert into OAuthUser table
INSERT INTO OAuthUser (
    tenantId, userId, email, phoneNumber, hashedPassword, userType, status
   )
   VALUES (
    @newTenantId,
    (SELECT id FROM User WHERE email = @email ORDER BY id DESC LIMIT 1),
    @email, '0987654321', @password, 1, 1
   );