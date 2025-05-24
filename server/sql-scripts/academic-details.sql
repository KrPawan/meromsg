CREATE TABLE AcademicDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    noOfPeriods INT NOT NULL,
    classCapacity VARCHAR(50) NOT NULL,
    academicYear VARCHAR(50) NOT NULL,
    attendance VARCHAR(50) NOT NULL,
    weekends VARCHAR(100) NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);
