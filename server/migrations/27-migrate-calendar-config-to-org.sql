-- =====================================================
-- MIGRATION: Migrate Calendar Configuration to Org Table
-- =====================================================
-- This migration moves calendar configuration from CalendarConfig table
-- to the Org table and removes the CalendarConfig table
-- =====================================================

-- Add calendarType column to Org table if it doesn't exist
ALTER TABLE Org ADD COLUMN IF NOT EXISTS calendarType ENUM('AD', 'BS', 'BOTH') NOT NULL DEFAULT 'BOTH';

-- Migrate existing calendar configuration to Org table
UPDATE Org o 
SET o.calendarType = (
    SELECT cc.calendarType 
    FROM CalendarConfig cc 
    WHERE cc.tenantId = o.tenantId 
    AND cc.isActive = TRUE 
    LIMIT 1
)
WHERE EXISTS (
    SELECT 1 
    FROM CalendarConfig cc 
    WHERE cc.tenantId = o.tenantId 
    AND cc.isActive = TRUE
);

-- Drop the CalendarConfig table
DROP TABLE IF EXISTS CalendarConfig; 