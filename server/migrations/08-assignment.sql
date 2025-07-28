-- =====================================================
-- MIGRATION: Assignment Tables
-- =====================================================
-- This migration creates tables for assignment management
-- =====================================================

-- Assignment table for homework and projects
CREATE TABLE IF NOT EXISTS Assignment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    dueDate DATE NOT NULL,
    dueTime TIME NULL,
    attachmentUrl VARCHAR(500) NULL,
    status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 