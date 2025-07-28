-- =====================================================
-- MIGRATION: Student Management Tables
-- =====================================================
-- This migration creates tables for student management
-- including guardians, students, and class mappings
-- =====================================================

-- Guardian table for student parents/guardians
CREATE TABLE IF NOT EXISTS Guardian (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    email VARCHAR(200) NULL,
    phoneNumber VARCHAR(20) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    invitationStatus SMALLINT NOT NULL DEFAULT 0,
    accountStatus SMALLINT NOT NULL DEFAULT 0,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Student table for all enrolled students
CREATE TABLE IF NOT EXISTS Student (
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
    dueAmount INT NOT NULL DEFAULT 0,
    billingStartDate DATE NOT NULL,
    imageUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Student class mapping for enrollment
CREATE TABLE IF NOT EXISTS StudentClassMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 