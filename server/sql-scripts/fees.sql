CREATE TABLE FeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NULL,
    occurances VARCHAR(200) NULL DEFAULT('[]'),
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);


CREATE TABLE FeeStructure (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    feeComponentId INT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);
