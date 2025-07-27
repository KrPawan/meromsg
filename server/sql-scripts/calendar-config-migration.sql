-- Calendar Configuration Migration Script
-- This script adds the CalendarConfig table to existing databases

-- Create Calendar Configuration Table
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

-- Insert default calendar configuration for existing tenants
-- This will only insert if no configuration exists for the tenant
INSERT IGNORE INTO CalendarConfig (tenantId, calendarType, isActive, createdBy) 
SELECT DISTINCT tenantId, 'BOTH', TRUE, 1 
FROM User 
WHERE tenantId NOT IN (SELECT tenantId FROM CalendarConfig);

-- If no users exist, insert a default configuration
INSERT IGNORE INTO CalendarConfig (tenantId, calendarType, isActive, createdBy) 
VALUES ('default', 'BOTH', TRUE, 1);

-- Add comments for documentation
ALTER TABLE CalendarConfig 
COMMENT = 'Calendar type configuration for the application (AD=English, BS=Nepali, BOTH=Both calendars)'; 