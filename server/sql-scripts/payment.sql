CREATE TABLE Payment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    subTotal INT NOT NULL,
    discount INT NULL,
    total INT NOT NULL,
    paidOn DATETIME NOT NULL DEFAULT(NOW()),
    paymentMethod VARCHAR(100) NOT NULL,
    note VARCHAR(1000) NOT NULL,
    transactionId VARCHAR(200) NULL,
    recievedBy VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE PaymentDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    billId INT NOT NULL,
    paymentId INT NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);