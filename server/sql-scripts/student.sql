CREATE TABLE Student (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    regNo VARCHAR(50) NULL,
    admissionNumber VARCHAR(50) NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    dateOfBirth VARCHAR(20) NULL,
    emergencyContact VARCHAR(100) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    parentId INT NULL,
    importBatchId INT NULL,
    dueAmount INT NOT NULL DEFAULT(0),
    billingStartDate DATETIME NOT NULL DEFAULT(DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY)),
    imageUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE StudentClassMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE VIEW ClassStudentView 
AS
(SELECT
    s.id,
    s.tenantId,
    s.regNo,
    s.admissionNumber,
    s.firstName,
    s.lastName,
    s.imageUrl,
    c.name as className,
    sec.name as sectionName,
    scm.classId,
    scm.sectionId,
    s.dateOfBirth,
    s.parentId,
    s.emergencyContact,
    s.currentAddress,
    s.permanentAddress,
    s.dueAmount,
    s.billingStartDate
FROM Student s
INNER JOIN StudentClassMapping scm ON scm.studentId = s.id AND scm.tenantId = s.tenantId
INNER JOIN Class c ON c.id = scm.classId AND c.tenantId = s.tenantId
LEFT JOIN Section sec ON sec.id = scm.sectionId AND sec.tenantId = s.tenantId
);