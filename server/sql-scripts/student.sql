CREATE TABLE Student (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    classId INT NOT NULL,
    sectionId INT NOT NULL,
    dateOfBirth VARCHAR(20) NULL,
    parentName VARCHAR(100) NULL,
    localGuardian VARCHAR(100) NULL,
    emergencyContact VARCHAR(100) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    createdBy INT,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);