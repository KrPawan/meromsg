CREATE TABLE IF NOT EXISTS BillDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    billId INT NOT NULL,
    feeComponentId INT NULL,
    name VARCHAR(100) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

ALTER TABLE Student Add lastEstimateGeneratedOn DATE NULL;

CREATE OR REPLACE VIEW ClassStudentView 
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
    s.billingStartDate,
    s.lastEstimateGeneratedOn
FROM Student s
INNER JOIN StudentClassMapping scm ON scm.studentId = s.id AND scm.tenantId = s.tenantId
INNER JOIN Class c ON c.id = scm.classId AND c.tenantId = s.tenantId
LEFT JOIN Section sec ON sec.id = scm.sectionId AND sec.tenantId = s.tenantId
);