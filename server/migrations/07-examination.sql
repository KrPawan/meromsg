-- =====================================================
-- MIGRATION: Examination Tables
-- =====================================================
-- This migration creates tables for examination management
-- including exams and student marks
-- =====================================================

-- Examination table for test/exam management
CREATE TABLE IF NOT EXISTS Examination (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    academicYearId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    isFinal BOOLEAN DEFAULT FALSE,
    isUsedInFinalGrade BOOLEAN DEFAULT FALSE,
    weightage DECIMAL(5,2) DEFAULT 0.00,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Student exam marks for individual student results
CREATE TABLE IF NOT EXISTS StudentExamMark (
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
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 