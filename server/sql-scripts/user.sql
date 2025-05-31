CREATE TABLE User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    email VARCHAR(200) NULL,
    phoneNumber VARCHAR(20) NULL,
    dateOfBirth VARCHAR(20) NULL,
    dateOfJoining VARCHAR(20) NULL,
    emergencyContact VARCHAR(100) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    designationId INT NULL,
    departmentId INT NULL,
    locationId INT NULL,
    educationDetails VARCHAR(2000) NULL,
    experienceDetails VARCHAR(2000) NULL,
    invitationStatus SMALLINT NOT NULL DEFAULT(0),
    accountStatus SMALLINT NOT NULL DEFAULT(0),
    imageUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE UserRole (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NULL,
    permissions VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE UserRoleMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    userRoleId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE VIEW UserBasicDetailsView
AS
(SELECT
  U.id as userId,
  U.tenantId,
  U.firstName,
  U.lastName,
  U.imageUrl,
  COALESCE(UR.permissions, '[]') AS permissions,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  O.fullAddress AS orgFullAddress,
  AD.noOfPeriods,
  COALESCE(AD.weekends, '[]') AS weekends
FROM User U
INNER JOIN Org O ON O.tenantId = U.tenantId
LEFT JOIN UserRoleMapping URM ON URM.userId = u.id AND URM.tenantId = U.tenantId
LEFT JOIN UserRole UR ON UR.id = URM.userRoleId AND URM.tenantId = U.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = U.tenantId
);

CREATE TABLE AccountVerificationRequest (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NULL,
    userId INT NOT NULL,
    identifier VARCHAR(64) NOT NULL DEFAULT(UUID()),
    userType SMALLINT NOT NULL,
    actionType SMALLINT NOT NULL,
    expiresIn VARCHAR(20) NULL DEFAULT(24),
    createdBy INT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW())
);