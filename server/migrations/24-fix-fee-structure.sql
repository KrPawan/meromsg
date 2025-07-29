-- =====================================================
-- MIGRATION: Fix FeeStructure Table - Add feeComponentId
-- =====================================================
-- This migration adds the missing feeComponentId column to FeeStructure table
-- to match the model definition and repository expectations
-- =====================================================

-- Add feeComponentId column to FeeStructure table
ALTER TABLE FeeStructure 
ADD COLUMN feeComponentId INT NULL AFTER classId;

-- Add payFrequency column if it doesn't exist
ALTER TABLE FeeStructure 
ADD COLUMN payFrequency VARCHAR(50) NOT NULL DEFAULT 'yearly' AFTER name;

-- Add amount column if it doesn't exist  
ALTER TABLE FeeStructure 
ADD COLUMN amount VARCHAR(50) NOT NULL DEFAULT '0' AFTER payFrequency;

-- Add indexes for better performance
ALTER TABLE FeeStructure 
ADD INDEX idx_fee_component (feeComponentId),
ADD INDEX idx_class_component (classId, feeComponentId);

-- Update existing records to have default values
UPDATE FeeStructure 
SET feeComponentId = NULL 
WHERE feeComponentId IS NULL;

-- Add foreign key constraint if needed (optional)
-- ALTER TABLE FeeStructure 
-- ADD CONSTRAINT fk_fee_structure_component 
-- FOREIGN KEY (feeComponentId) REFERENCES FeeComponent(id) 
-- ON DELETE SET NULL; 