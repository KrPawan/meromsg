CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantid VARCHAR(64) NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NULL,
    classid INT NOT NULL,
    sectionid INT NOT NULL,
    dateofbirth VARCHAR(20) NULL,
    parentname VARCHAR(100) NULL,
    localguardian VARCHAR(100) NULL,
    emergencycontact VARCHAR(100) NULL,
    currentaddress VARCHAR(100) NULL,
    permanentaddress VARCHAR(100) NULL,
    createdby INT,
    createdon DATETIME NOT NULL DEFAULT(NOW()),
    updatedby INT,
    updatedon DATETIME NOT NULL DEFAULT(NOW())
);