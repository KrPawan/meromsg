-- =====================================================
-- MIGRATION: Attendance and Timetable Tables
-- =====================================================
-- This migration creates tables for attendance tracking
-- and timetable management
-- =====================================================

-- Student attendance logs
CREATE TABLE IF NOT EXISTS AttendanceLogs (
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
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Timetable for class schedules
CREATE TABLE IF NOT EXISTS TimeTable (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    day INT NOT NULL,
    periodId INT NOT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Duty sheet for staff assignments
CREATE TABLE IF NOT EXISTS DutySheet (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    day INT NOT NULL,
    periodId INT NOT NULL,
    dutyType VARCHAR(50) NOT NULL,
    location VARCHAR(100) NULL,
    description TEXT NULL,
    isActive BOOLEAN NOT NULL DEFAULT TRUE,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 