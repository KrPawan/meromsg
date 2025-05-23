CREATE TABLE AttendanceLogs (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    year INT(11) NOT NULL,
    month INT(11) NOT NULL,
    day INT(11) NOT NULL,
    studentId INT(11) NOT NULL,
    classId INT(11) NOT NULL,
    sectionId INT(11) NULL,
    periodId INT(11) NOT NULL,
    subjectId INT(11) NULL,
    status VARCHAR(2) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);