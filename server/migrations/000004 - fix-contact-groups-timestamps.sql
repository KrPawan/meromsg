-- Migration: Fix contact_groups table timestamps
-- This migration adds the missing createdAt and updatedAt columns

-- Add createdAt column if it doesn't exist
ALTER TABLE `contact_groups` 
ADD COLUMN IF NOT EXISTS `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Add updatedAt column if it doesn't exist  
ALTER TABLE `contact_groups` 
ADD COLUMN IF NOT EXISTS `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Update existing records to have timestamps
UPDATE `contact_groups` 
SET `createdAt` = CURRENT_TIMESTAMP, `updatedAt` = CURRENT_TIMESTAMP 
WHERE `createdAt` IS NULL OR `updatedAt` IS NULL;
