-- =====================================================
-- MIGRATION: Fix FeeEstimate Table Structure
-- =====================================================
-- This migration adds missing columns to FeeEstimate table
-- =====================================================

-- Add missing columns to FeeEstimate table
ALTER TABLE FeeEstimate 
ADD COLUMN year INT NULL AFTER studentId,
ADD COLUMN month INT NULL AFTER year,
ADD COLUMN feeComponents TEXT NULL AFTER netAmount,
ADD COLUMN billId INT NULL AFTER feeComponents;

-- Update existing records with current year and month
UPDATE FeeEstimate 
SET year = YEAR(CURDATE()), 
    month = MONTH(CURDATE()) 
WHERE year IS NULL OR month IS NULL;

-- Add indexes for the new columns
ALTER TABLE FeeEstimate 
ADD INDEX idx_year_month (year, month),
ADD INDEX idx_bill (billId); 