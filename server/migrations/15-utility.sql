-- =====================================================
-- MIGRATION: Utility Tables
-- =====================================================
-- This migration creates utility tables for system operations
-- including import requests and error logging
-- =====================================================

-- Excel import request table for bulk data imports
CREATE TABLE IF NOT EXISTS ExcelImportRequest (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fileName VARCHAR(500) NOT NULL,
    importType VARCHAR(100) NOT NULL,
    headers TEXT NOT NULL,
    records TEXT NOT NULL,
    status ENUM('PROCESSING', 'COMPLETED') DEFAULT 'PROCESSING',
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Error logs table for system error tracking
CREATE TABLE IF NOT EXISTS ErrorLogs (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    method VARCHAR(10) NOT NULL,
    url VARCHAR(1000) NOT NULL,
    exception VARCHAR(2048) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW()
); 