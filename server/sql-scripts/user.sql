CREATE TABLE User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    email VARCHAR(200) NULL,
    phoneNumber VARCHAR(20) NULL,
    dateOfBirth VARCHAR(20) NULL,
    qualification VARCHAR(500) NULL,
    experience VARCHAR(500) NULL,
    dateOfJoining VARCHAR(20) NULL,
    specilization VARCHAR(500) NULL,
    emergencyContact VARCHAR(100) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    invitationStatus SMALLINT NOT NULL DEFAULT(0),
    accountStatus SMALLINT NOT NULL DEFAULT(0),
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE UserRegistration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    registrationKey VARCHAR(64) NOT NULL DEFAULT(UUID()),
    userType SMALLINT NOT NULL,
    expiresIn VARCHAR(20) NULL DEFAULT(24),
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);