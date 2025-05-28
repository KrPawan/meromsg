CREATE TABLE Payment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    receiptNumber VARCHAR(100) NOT NULL,
    fiscalYearId INT NOT NULL,
    billId INT NOT NULL,
    amount INT NOT NULL,
    paidBy VARCHAR(200) NOT NULL,
    paidOn DATETIME NOT NULL DEFAULT(NOW()),
    paymentMethod VARCHAR(100) NOT NULL,
    transactionId VARCHAR(200) NULL,
    recievedBy VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);