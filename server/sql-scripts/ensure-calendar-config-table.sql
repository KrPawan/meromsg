-- Ensure CalendarConfig table exists and has correct structure
-- This script can be run multiple times safely

-- Create Calendar Configuration Table if it doesn't exist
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

-- Insert default calendar configuration if it doesn't exist
INSERT IGNORE INTO CalendarConfig (tenantId, calendarType, isActive, createdBy) VALUES
('default', 'BOTH', TRUE, 1);

-- Show current data
SELECT * FROM CalendarConfig;

-- Show table structure
DESCRIBE CalendarConfig; 