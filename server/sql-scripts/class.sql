CREATE TABLE Class (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    identifier VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    regNoConfig VARCHAR(100) NULL,
    noOfPeriods INT NOT NULL,
    createdBy INT,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Section (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdBy INT,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Subject (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    bookName VARCHAR(100) NOT NULL,
    bookPublication VARCHAR(100) NOT NULL,
    createdBy INT,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);