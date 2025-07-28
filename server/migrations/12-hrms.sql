-- =====================================================
-- MIGRATION: HRMS Tables
-- =====================================================
-- This migration creates tables for Human Resource Management System
-- including attendance, leave management, and HR configurations
-- =====================================================

-- Employee attendance tracking
CREATE TABLE IF NOT EXISTS EmployeeAttendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    date DATE NOT NULL,
    checkIn TIME NULL,
    checkOut TIME NULL,
    totalHours DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('present', 'absent', 'late', 'half-day') DEFAULT 'present',
    lateEntry INT DEFAULT 0,
    earlyExit INT DEFAULT 0,
    totalDelay INT DEFAULT 0,
    remarks TEXT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_user_date (tenantId, userId, date),
    INDEX idx_date (date),
    INDEX idx_user (userId)
);

-- Leave types for different types of leave
CREATE TABLE IF NOT EXISTS LeaveType (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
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

-- Leave applications for employee leave requests
CREATE TABLE IF NOT EXISTS LeaveApplication (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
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

-- Attendance configuration for HR settings
CREATE TABLE IF NOT EXISTS AttendanceConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    workingHours DECIMAL(3,1) DEFAULT 8.0,
    lateThreshold INT DEFAULT 15,
    earlyDepartureThreshold INT DEFAULT 30,
    overtimeThreshold DECIMAL(3,1) DEFAULT 8.0,
    weekendDays JSON NULL,
    holidays JSON NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant (tenantId),
    UNIQUE KEY uk_tenant (tenantId)
);

-- Insert default leave types
INSERT IGNORE INTO LeaveType (tenantId, name, description, isPaid, maxDaysPerYear, color, createdBy) VALUES
('default', 'Sick Leave', 'Medical leave for illness or health issues', TRUE, 15, '#EF4444', 1),
('default', 'Casual Leave', 'Personal leave for urgent matters', FALSE, 10, '#F59E0B', 1),
('default', 'Annual Leave', 'Regular vacation leave', TRUE, 21, '#10B981', 1),
('default', 'Maternity Leave', 'Leave for expecting mothers', TRUE, 90, '#EC4899', 1),
('default', 'Paternity Leave', 'Leave for new fathers', TRUE, 15, '#8B5CF6', 1),
('default', 'Bereavement Leave', 'Leave for family bereavement', TRUE, 7, '#6B7280', 1),
('default', 'Study Leave', 'Leave for educational purposes', FALSE, 5, '#3B82F6', 1),
('default', 'Unpaid Leave', 'Leave without pay', FALSE, 30, '#DC2626', 1);

-- Insert default attendance configuration
INSERT IGNORE INTO AttendanceConfiguration (tenantId, workingHours, lateThreshold, earlyDepartureThreshold, overtimeThreshold, weekendDays, holidays, createdBy) VALUES
('default', 8.0, 15, 30, 8.0, '[0,6]', '[]', 1); 