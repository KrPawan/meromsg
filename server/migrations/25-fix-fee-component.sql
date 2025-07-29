-- =====================================================
-- MIGRATION: Fix FeeComponent Table Structure
-- =====================================================
-- This migration fixes the FeeComponent table to match the model definition
-- and the correct structure from all_in_one.sql
-- =====================================================

-- Add missing columns to FeeComponent table
ALTER TABLE FeeComponent 
ADD COLUMN payFrequency VARCHAR(50) NOT NULL DEFAULT 'yearly' AFTER name,
ADD COLUMN occurances VARCHAR(200) NULL DEFAULT '[]' AFTER amount;

-- Change amount column type from INT to VARCHAR(50)
ALTER TABLE FeeComponent 
MODIFY COLUMN amount VARCHAR(50) NULL;

-- Remove old columns that are not needed
ALTER TABLE FeeComponent 
DROP COLUMN description,
DROP COLUMN isOptional,
DROP COLUMN isRecurring,
DROP COLUMN frequency;

-- Add indexes for better performance
ALTER TABLE FeeComponent 
ADD INDEX idx_tenant_name (tenantId, name);

-- Update existing records with default values
UPDATE FeeComponent 
SET payFrequency = 'yearly' 
WHERE payFrequency IS NULL OR payFrequency = '';

UPDATE FeeComponent 
SET occurances = '[]' 
WHERE occurances IS NULL;

-- Convert existing amount values to string format
UPDATE FeeComponent 
SET amount = CAST(amount AS CHAR) 
WHERE amount IS NOT NULL; 