CREATE TABLE TimeTable (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    day INT NOT NULL,
    periodId INT NOT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);