CREATE TABLE FeeEstimate (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    year INT NOT NULL,
    month INT NOT NULL,
    totalAmount INT NOT NULL,
    feeComponents VARCHAR(1024) NOT NULL,
    status VARCHAR(10) NOT NULL,
    billId INT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);