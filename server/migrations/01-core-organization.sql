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
    calendarType ENUM('AD', 'BS', 'BOTH') NOT NULL DEFAULT 'BOTH',
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Insert default organization if it doesn't exist
INSERT IGNORE INTO Org (tenantId, fullName, shortName, establishedOn, registrationNumber, contactNumber, fullAddress, currency, calendarType, createdBy) VALUES
('default', 'Nidhi Tech Labs', 'N.T.L', '0006-06-13', '98765678', '0987654321', 'Birgunj, Nepal', 'INR', 'BOTH', 1); 