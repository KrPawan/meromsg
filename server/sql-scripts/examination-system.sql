-- Examination System Tables
-- This script creates tables for examination configuration and student marks

-- Academic Year Table
CREATE TABLE AcademicYear (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(50) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status ENUM('current', 'completed') NOT NULL DEFAULT 'completed',
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW()),
    UNIQUE KEY uk_tenant_name (tenantId, name)
);

-- Updated Examination Table (remove academicYear string, add academicYearId FK)
DROP TABLE IF EXISTS Examination;
CREATE TABLE Examination (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    academicYearId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    isFinal BOOLEAN DEFAULT FALSE,
    isUsedInFinalGrade BOOLEAN DEFAULT FALSE,
    weightage DECIMAL(5,2) DEFAULT 0.00,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

-- Remove UnitTest and related tables if present
DROP TABLE IF EXISTS UnitTest;

-- Student Exam Marks Table
CREATE TABLE StudentExamMark (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    examId INT NOT NULL,
    examType ENUM('examination', 'unittest') NOT NULL,
    subjectId INT NOT NULL,
    marksObtained DECIMAL(5,2) NOT NULL,
    maxMarks DECIMAL(5,2) NOT NULL,
    percentage DECIMAL(5,2) GENERATED ALWAYS AS ((marksObtained / maxMarks) * 100) STORED,
    remarks TEXT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

-- View for Student Exam Marks with Details
CREATE VIEW StudentExamMarkView AS
SELECT 
    sem.id,
    sem.tenantId,
    sem.studentId,
    s.firstName,
    s.lastName,
    s.regNo,
    s.admissionNumber,
    sem.examId,
    sem.examType,
    CASE 
        WHEN sem.examType = 'examination' THEN e.name
        WHEN sem.examType = 'unittest' THEN ut.name
    END as examName,
    sem.subjectId,
    sub.name as subjectName,
    sem.marksObtained,
    sem.maxMarks,
    sem.percentage,
    sem.remarks,
    sem.createdBy,
    sem.createdOn,
    sem.updatedBy,
    sem.updatedOn
FROM StudentExamMark sem
INNER JOIN Student s ON s.id = sem.studentId AND s.tenantId = sem.tenantId
INNER JOIN Subject sub ON sub.id = sem.subjectId AND sub.tenantId = sem.tenantId
LEFT JOIN Examination e ON e.id = sem.examId AND sem.examType = 'examination'
LEFT JOIN UnitTest ut ON ut.id = sem.examId AND sem.examType = 'unittest'; 