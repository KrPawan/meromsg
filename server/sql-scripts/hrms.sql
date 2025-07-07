-- HRMS Tables
-- Employee Attendance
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

-- Leave Types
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

-- Leave Applications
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

-- Attendance Configuration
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

-- Update SalarySheetItem table to include attendance data
ALTER TABLE SalarySheetItem ADD COLUMN attendanceData JSON NULL AFTER bonuses;

-- Insert default leave types
INSERT INTO LeaveType (tenantId, name, description, isPaid, maxDays, isActive) VALUES
('default', 'Annual Leave', 'Regular annual leave with full pay', TRUE, 21, TRUE),
('default', 'Sick Leave', 'Medical leave with full pay', TRUE, 14, TRUE),
('default', 'Personal Leave', 'Personal time off without pay', FALSE, 5, TRUE),
('default', 'Maternity Leave', 'Maternity leave with full pay', TRUE, 90, TRUE),
('default', 'Paternity Leave', 'Paternity leave with full pay', TRUE, 14, TRUE),
('default', 'Study Leave', 'Leave for educational purposes', FALSE, 10, TRUE),
('default', 'Unpaid Leave', 'Leave without pay', FALSE, 30, TRUE);

-- Insert default attendance configuration
INSERT INTO AttendanceConfiguration (tenantId, workingHours, lateThreshold, halfDayThreshold, weekStartDay, isActive) VALUES
('default', 8.0, 15, 4, 'MONDAY', TRUE); 