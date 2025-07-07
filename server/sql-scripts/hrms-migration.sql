-- HRMS Migration Script
-- This script adds HRMS functionality to existing databases
-- Run this after the main hrms.sql script

-- Check if tables exist and create them if they don't
-- Employee Attendance Table
CREATE TABLE IF NOT EXISTS EmployeeAttendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    date DATE NOT NULL,
    checkIn TIME NULL,
    checkOut TIME NULL,
    totalHours DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('present', 'absent', 'late', 'half-day') DEFAULT 'present',
    remarks TEXT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_user_date (tenantId, userId, date),
    INDEX idx_date (date),
    INDEX idx_user (userId)
);

-- Leave Types Table
CREATE TABLE IF NOT EXISTS LeaveType (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    isPaid BOOLEAN DEFAULT FALSE,
    maxDaysPerYear INT DEFAULT 0,
    color VARCHAR(7) DEFAULT '#3B82F6',
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant (tenantId),
    UNIQUE KEY uk_tenant_name (tenantId, name)
);

-- Leave Applications Table
CREATE TABLE IF NOT EXISTS LeaveApplication (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    leaveTypeId INT NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    totalDays INT NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approvedBy INT NULL,
    approvedOn DATETIME NULL,
    remarks TEXT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_user (tenantId, userId),
    INDEX idx_status (status),
    INDEX idx_dates (startDate, endDate),
    FOREIGN KEY (leaveTypeId) REFERENCES LeaveType(id) ON DELETE CASCADE
);

-- Attendance Configuration Table
CREATE TABLE IF NOT EXISTS AttendanceConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    workingHours DECIMAL(3,1) DEFAULT 8.0,
    lateThreshold INT DEFAULT 15,
    earlyDepartureThreshold INT DEFAULT 30,
    overtimeThreshold DECIMAL(3,1) DEFAULT 8.0,
    weekendDays JSON DEFAULT '[]',
    holidays JSON DEFAULT '[]',
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant (tenantId),
    UNIQUE KEY uk_tenant (tenantId)
);

-- Insert default data only if it doesn't exist
-- Default Leave Types
INSERT IGNORE INTO LeaveType (tenantId, name, description, isPaid, maxDaysPerYear, color, createdBy) VALUES
(1, 'Sick Leave', 'Medical leave for illness or health issues', TRUE, 15, '#EF4444', 1),
(1, 'Casual Leave', 'Personal leave for urgent matters', FALSE, 10, '#F59E0B', 1),
(1, 'Annual Leave', 'Regular vacation leave', TRUE, 21, '#10B981', 1),
(1, 'Maternity Leave', 'Leave for expecting mothers', TRUE, 90, '#EC4899', 1),
(1, 'Paternity Leave', 'Leave for new fathers', TRUE, 15, '#8B5CF6', 1),
(1, 'Bereavement Leave', 'Leave for family bereavement', TRUE, 7, '#6B7280', 1),
(1, 'Study Leave', 'Leave for educational purposes', FALSE, 5, '#3B82F6', 1),
(1, 'Unpaid Leave', 'Leave without pay', FALSE, 30, '#DC2626', 1);

-- Default Attendance Configuration
INSERT IGNORE INTO AttendanceConfiguration (tenantId, workingHours, lateThreshold, earlyDepartureThreshold, overtimeThreshold, weekendDays, holidays, createdBy) VALUES
(1, 8.0, 15, 30, 8.0, '[0,6]', '[]', 1);

-- Add columns to existing tables if they don't exist
-- Add attendance data to salary sheet items if not exists
ALTER TABLE SalarySheetItem 
ADD COLUMN IF NOT EXISTS attendanceData JSON NULL COMMENT 'Attendance data for this salary calculation';

-- Add type column to salary sheet if not exists
ALTER TABLE SalarySheet 
ADD COLUMN IF NOT EXISTS type VARCHAR(50) DEFAULT 'REGULAR' COMMENT 'Type of salary sheet (REGULAR, ATTENDANCE_BASED)';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attendance_user_date ON EmployeeAttendance (userId, date);
CREATE INDEX IF NOT EXISTS idx_leave_app_user_status ON LeaveApplication (userId, status);
CREATE INDEX IF NOT EXISTS idx_leave_app_dates ON LeaveApplication (startDate, endDate);
CREATE INDEX IF NOT EXISTS idx_salary_sheet_type ON SalarySheet (type);

-- Add foreign key constraints if they don't exist
-- Note: This might fail if data already exists, so we use IGNORE
SET FOREIGN_KEY_CHECKS = 0;

-- Add foreign key for LeaveApplication.leaveTypeId if it doesn't exist
-- This is handled by the CREATE TABLE statement above

SET FOREIGN_KEY_CHECKS = 1;

-- Update existing salary sheets to have type
UPDATE SalarySheet SET type = 'REGULAR' WHERE type IS NULL OR type = '';

-- Create views for easier reporting
CREATE OR REPLACE VIEW v_employee_attendance_summary AS
SELECT 
    ea.userId,
    u.firstName,
    u.lastName,
    COUNT(CASE WHEN ea.status = 'present' THEN 1 END) as present_days,
    COUNT(CASE WHEN ea.status = 'absent' THEN 1 END) as absent_days,
    COUNT(CASE WHEN ea.status = 'late' THEN 1 END) as late_days,
    COUNT(CASE WHEN ea.status = 'half-day' THEN 1 END) as half_day_days,
    COUNT(*) as total_days,
    ROUND(COUNT(CASE WHEN ea.status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2) as attendance_percentage,
    AVG(ea.totalHours) as avg_hours_per_day
FROM EmployeeAttendance ea
JOIN User u ON ea.userId = u.id
WHERE ea.tenantId = 1
GROUP BY ea.userId, u.firstName, u.lastName;

CREATE OR REPLACE VIEW v_leave_balance_summary AS
SELECT 
    la.userId,
    u.firstName,
    u.lastName,
    lt.name as leave_type,
    lt.maxDaysPerYear,
    COUNT(CASE WHEN la.status = 'approved' THEN 1 END) as used_days,
    lt.maxDaysPerYear - COUNT(CASE WHEN la.status = 'approved' THEN 1 END) as remaining_days
FROM LeaveType lt
CROSS JOIN User u
LEFT JOIN LeaveApplication la ON lt.id = la.leaveTypeId AND u.id = la.userId
WHERE lt.tenantId = 1 AND u.tenantId = 1
GROUP BY la.userId, u.firstName, u.lastName, lt.name, lt.maxDaysPerYear;

-- Create stored procedures for common operations
DELIMITER //

-- Procedure to calculate attendance percentage for a user in a given month
CREATE PROCEDURE IF NOT EXISTS CalculateAttendancePercentage(
    IN p_userId INT,
    IN p_month INT,
    IN p_year INT,
    OUT p_attendance_percentage DECIMAL(5,2)
)
BEGIN
    SELECT 
        ROUND(COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2)
    INTO p_attendance_percentage
    FROM EmployeeAttendance 
    WHERE userId = p_userId 
    AND MONTH(date) = p_month 
    AND YEAR(date) = p_year;
END //

-- Procedure to get leave balance for a user
CREATE PROCEDURE IF NOT EXISTS GetLeaveBalance(
    IN p_userId INT,
    IN p_year INT
)
BEGIN
    SELECT 
        lt.name as leave_type,
        lt.maxDaysPerYear as total_days,
        COALESCE(COUNT(CASE WHEN la.status = 'approved' THEN 1 END), 0) as used_days,
        lt.maxDaysPerYear - COALESCE(COUNT(CASE WHEN la.status = 'approved' THEN 1 END), 0) as remaining_days
    FROM LeaveType lt
    LEFT JOIN LeaveApplication la ON lt.id = la.leaveTypeId 
        AND la.userId = p_userId 
        AND YEAR(la.startDate) = p_year
    WHERE lt.tenantId = 1
    GROUP BY lt.id, lt.name, lt.maxDaysPerYear;
END //

DELIMITER ;

-- Grant permissions (adjust as needed for your database setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON EmployeeAttendance TO 'your_app_user'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON LeaveType TO 'your_app_user'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON LeaveApplication TO 'your_app_user'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON AttendanceConfiguration TO 'your_app_user'@'localhost';
-- GRANT EXECUTE ON PROCEDURE CalculateAttendancePercentage TO 'your_app_user'@'localhost';
-- GRANT EXECUTE ON PROCEDURE GetLeaveBalance TO 'your_app_user'@'localhost';

-- Add attendanceData column to SalarySheetItem if it doesn't exist
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = 'SalarySheetItem' 
     AND COLUMN_NAME = 'attendanceData') = 0,
    'ALTER TABLE SalarySheetItem ADD COLUMN attendanceData JSON NULL AFTER bonuses',
    'SELECT "attendanceData column already exists"'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Create EmployeeAttendance table if it doesn't exist
CREATE TABLE IF NOT EXISTS EmployeeAttendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    date DATE NOT NULL,
    checkInTime TIME NULL,
    checkOutTime TIME NULL,
    status ENUM('PRESENT', 'ABSENT', 'LATE', 'HALF_DAY') DEFAULT 'PRESENT',
    notes TEXT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_user_date (tenantId, userId, date),
    INDEX idx_user_date (userId, date),
    INDEX idx_date (date)
);

-- Create LeaveType table if it doesn't exist
CREATE TABLE IF NOT EXISTS LeaveType (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    isPaid BOOLEAN DEFAULT FALSE,
    maxDays INT DEFAULT 0,
    isActive BOOLEAN DEFAULT TRUE,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_active (tenantId, isActive)
);

-- Create LeaveApplication table if it doesn't exist
CREATE TABLE IF NOT EXISTS LeaveApplication (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    leaveTypeId INT NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    totalDays INT NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    approvedBy INT NULL,
    approvedOn DATETIME NULL,
    comments TEXT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_user (tenantId, userId),
    INDEX idx_user_status (userId, status),
    INDEX idx_status (status),
    FOREIGN KEY (leaveTypeId) REFERENCES LeaveType(id) ON DELETE CASCADE
);

-- Create AttendanceConfiguration table if it doesn't exist
CREATE TABLE IF NOT EXISTS AttendanceConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    workingHours DECIMAL(3,1) DEFAULT 8.0,
    lateThreshold INT DEFAULT 15,
    halfDayThreshold INT DEFAULT 4,
    weekStartDay ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY') DEFAULT 'MONDAY',
    isActive BOOLEAN DEFAULT TRUE,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_active (tenantId, isActive)
);

-- Insert default leave types if they don't exist
INSERT IGNORE INTO LeaveType (tenantId, name, description, isPaid, maxDays, isActive) VALUES
('default', 'Annual Leave', 'Regular annual leave with full pay', TRUE, 21, TRUE),
('default', 'Sick Leave', 'Medical leave with full pay', TRUE, 14, TRUE),
('default', 'Personal Leave', 'Personal time off without pay', FALSE, 5, TRUE),
('default', 'Maternity Leave', 'Maternity leave with full pay', TRUE, 90, TRUE),
('default', 'Paternity Leave', 'Paternity leave with full pay', TRUE, 14, TRUE),
('default', 'Study Leave', 'Leave for educational purposes', FALSE, 10, TRUE),
('default', 'Unpaid Leave', 'Leave without pay', FALSE, 30, TRUE);

-- Insert default attendance configuration if it doesn't exist
INSERT IGNORE INTO AttendanceConfiguration (tenantId, workingHours, lateThreshold, halfDayThreshold, weekStartDay, isActive) VALUES
('default', 8.0, 15, 4, 'MONDAY', TRUE); 