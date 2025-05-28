CREATE TABLE Org (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    shortName VARCHAR(50) NOT NULL,
    establishedOn VARCHAR(50) NOT NULL,
    registrationNumber VARCHAR(50) NULL,
    contactNumber VARCHAR(50) NOT NULL,
    fullAddress VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE FiscalYearDetail (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);
