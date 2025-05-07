CREATE TABLE ExcelImportRequest (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fileName VARCHAR(500) NOT NULL,
    importType VARCHAR(100) NOT NULL,
    headers VARCHAR(1000) NOT NULL,
    records VARCHAR(2048) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);