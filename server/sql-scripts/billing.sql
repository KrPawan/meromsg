CREATE TABLE Billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    billNumber VARCHAR(100) NOT NULL,
    fiscalYearId INT NOT NULL,
    studentId INT NOT NULL,
    feeComponents VARCHAR(1024) NOT NULL,
    subTotal INT NOT NULL,
    discountAmount INT NOT NULL DEFAULT(0),
    previousBillDues INT NOT NULL DEFAULT(0),
    totalAmount INT NOT NULL,
    note VARCHAR(1000) NULL,
    amountReceived INT NOT NULL DEFAULT(0),
    status VARCHAR(10) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);