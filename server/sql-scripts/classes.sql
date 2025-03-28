CREATE TABLE classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantid VARCHAR(64) NOT NULL,
    identifier VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdby INT,
    createdon DATETIME NOT NULL DEFAULT(NOW()),
    updatedby INT,
    updatedon DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantid VARCHAR(64) NOT NULL,
    classid INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdby INT,
    createdon DATETIME NOT NULL DEFAULT(NOW()),
    updatedby INT,
    updatedon DATETIME NOT NULL DEFAULT(NOW())
);