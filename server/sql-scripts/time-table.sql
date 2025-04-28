CREATE TABLE TimeTable (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NOT NULL,
    day VARCHAR(10) NOT NULL,
    periodId INT NOT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    createdBy INT,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);