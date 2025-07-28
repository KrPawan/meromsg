-- =====================================================
-- MIGRATION: Configuration Tables
-- =====================================================
-- This migration creates configuration tables for various system settings
-- including roll numbers, bill numbers, receipt numbers, and other configs
-- =====================================================

-- Roll number configuration for different classes
CREATE TABLE IF NOT EXISTS RollNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    prefix VARCHAR(100) NOT NULL,
    suffix VARCHAR(100) NOT NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant_class (tenantId, classId)
);

-- Bill number configuration for billing system
CREATE TABLE IF NOT EXISTS BillNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    prefix VARCHAR(100) NOT NULL,
    suffix VARCHAR(100) NOT NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    resetsOn DATETIME NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant (tenantId)
);

-- Receipt number configuration for payment receipts
CREATE TABLE IF NOT EXISTS ReceiptNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    prefix VARCHAR(100) NOT NULL,
    suffix VARCHAR(100) NOT NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    resetsOn DATETIME NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant (tenantId)
);

-- ID card configuration for student/staff ID cards
CREATE TABLE IF NOT EXISTS IdCardConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    config JSON NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant (tenantId)
);

-- Payment receipt configuration for receipt templates
CREATE TABLE IF NOT EXISTS PaymentReceiptConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    config JSON NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant (tenantId)
); 