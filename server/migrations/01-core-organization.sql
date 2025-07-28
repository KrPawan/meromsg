-- =====================================================
-- MIGRATION: Core Organization Tables
-- =====================================================
-- This migration creates the foundational organization tables
-- that have no dependencies on other tables
-- =====================================================

-- Organization table - the main entity for multi-tenancy
CREATE TABLE IF NOT EXISTS Org (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    shortName VARCHAR(50) NOT NULL,
    establishedOn VARCHAR(50) NOT NULL,
    registrationNumber VARCHAR(50) NULL,
    contactNumber VARCHAR(50) NOT NULL,
    fullAddress VARCHAR(200) NOT NULL,
    logoUrl VARCHAR(500) NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Calendar configuration for different calendar types (AD/BS/BOTH)
CREATE TABLE IF NOT EXISTS CalendarConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    calendarType ENUM('AD', 'BS', 'BOTH') NOT NULL DEFAULT 'BOTH',
    isActive BOOLEAN DEFAULT TRUE,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant_active (tenantId, isActive),
    UNIQUE KEY uk_tenant (tenantId)
);

-- Insert default calendar configuration
INSERT IGNORE INTO CalendarConfig (tenantId, calendarType, isActive, createdBy) VALUES
('default', 'BOTH', TRUE, 1); 