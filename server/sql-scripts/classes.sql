CREATE TABLE classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantid UUID NOT NULL,
    identifier VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdby UUID,
    createdon DATETIME NOT NULL DEFAULT(NOW()),
    updatedby UUID,
    updatedon DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantid UUID NOT NULL,
    identifier UUID Unique NOT NULL DEFAULT(UUID()),
    classid INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdby UUID,
    createdon DATETIME NOT NULL DEFAULT(NOW()),
    updatedby UUID,
    updatedon DATETIME NOT NULL DEFAULT(NOW())
);