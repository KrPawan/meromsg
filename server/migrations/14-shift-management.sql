-- =====================================================
-- MIGRATION: Shift Management Tables
-- =====================================================
-- This migration creates tables for shift management
-- including employee shifts and student shift configurations
-- =====================================================

-- Employee shift table for staff shift assignments
CREATE TABLE IF NOT EXISTS EmployeeShift (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    shiftStart TIME NOT NULL,
    shiftEnd TIME NOT NULL,
    effectiveFrom DATE NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Student shift configuration for different shift timings
CREATE TABLE IF NOT EXISTS StudentShiftConfig (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(64) NOT NULL,
    startTime TIME NOT NULL,
    endTime TIME NOT NULL,
    effectiveFrom DATE NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Class shift override for specific class timing overrides
CREATE TABLE IF NOT EXISTS ClassShiftOverride (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    shiftId INT NOT NULL,
    startTime TIME NOT NULL,
    endTime TIME NOT NULL,
    effectiveFrom DATE NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 