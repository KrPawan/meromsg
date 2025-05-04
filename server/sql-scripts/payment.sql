CREATE TABLE FeePayment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    classId INT NOT NULL,
    subTotal INT NOT NULL,
    discount INT NULL,
    total INT NOT NULL,
    paidOn DATETIME NOT NULL DEFAULT(NOW()),
    feeComponents VARCHAR(1024) NOT NULL,
    recievedBy VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);