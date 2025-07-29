-- =====================================================
-- MIGRATION: Biometric Attendance System
-- =====================================================
-- This migration creates tables for biometric attendance tracking
-- for students using ZKTeco devices
-- =====================================================

-- Biometric device configuration
CREATE TABLE IF NOT EXISTS BiometricDevice (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    deviceId VARCHAR(100) NOT NULL UNIQUE,
    deviceName VARCHAR(100) NOT NULL,
    location VARCHAR(100) NULL,
    deviceType ENUM('ZKTeco', 'Other') DEFAULT 'ZKTeco',
    isActive BOOLEAN DEFAULT TRUE,
    lastSyncTime DATETIME NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_device (tenantId, deviceId),
    INDEX idx_active (isActive)
);

-- Student biometric registration (links student to biometric ID)
CREATE TABLE IF NOT EXISTS StudentBiometricRegistration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    biometricId VARCHAR(100) NOT NULL,
    deviceId VARCHAR(100) NOT NULL,
    registrationDate DATE NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_biometric (tenantId, studentId, biometricId),
    UNIQUE KEY uk_biometric_device (tenantId, biometricId, deviceId),
    INDEX idx_student (studentId),
    INDEX idx_biometric (biometricId),
    INDEX idx_device (deviceId),
    FOREIGN KEY (studentId) REFERENCES Student(id) ON DELETE CASCADE
);

-- Raw biometric attendance logs from device
CREATE TABLE IF NOT EXISTS BiometricAttendanceLog (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    deviceId VARCHAR(100) NOT NULL,
    biometricId VARCHAR(100) NOT NULL,
    studentId INT NULL, -- NULL if student not registered
    timestamp DATETIME NOT NULL,
    status TINYINT NOT NULL COMMENT '0=CheckOut, 1=CheckIn',
    rawData TEXT NULL COMMENT 'Original JSON data from device',
    processed BOOLEAN DEFAULT FALSE,
    processedOn DATETIME NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_device_timestamp (deviceId, timestamp),
    INDEX idx_student_timestamp (studentId, timestamp),
    INDEX idx_biometric_timestamp (biometricId, timestamp),
    INDEX idx_processed (processed),
    INDEX idx_tenant_date (tenantId, timestamp)
);

-- Processed student attendance records
CREATE TABLE IF NOT EXISTS StudentAttendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    date DATE NOT NULL,
    firstCheckIn TIME NULL,
    lastCheckOut TIME NULL,
    totalCheckIns INT DEFAULT 0,
    totalCheckOuts INT DEFAULT 0,
    isLate BOOLEAN DEFAULT FALSE,
    isEarly BOOLEAN DEFAULT FALSE,
    lateMinutes INT DEFAULT 0,
    earlyMinutes INT DEFAULT 0,
    status ENUM('present', 'absent', 'late', 'half-day') DEFAULT 'present',
    remarks TEXT NULL,
    biometricLogIds TEXT NULL COMMENT 'Array of BiometricAttendanceLog IDs',
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_date (tenantId, studentId, date),
    INDEX idx_student_date (studentId, date),
    INDEX idx_class_date (classId, date),
    INDEX idx_date_status (date, status),
    FOREIGN KEY (studentId) REFERENCES Student(id) ON DELETE CASCADE,
    FOREIGN KEY (classId) REFERENCES Class(id) ON DELETE CASCADE
);

-- Attendance configuration for late/early thresholds
CREATE TABLE IF NOT EXISTS StudentAttendanceConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    lateThresholdMinutes INT DEFAULT 15 COMMENT 'Minutes after shift start to be considered late',
    earlyDepartureThresholdMinutes INT DEFAULT 30 COMMENT 'Minutes before shift end to be considered early departure',
    checkInDeduplicationMinutes INT DEFAULT 30 COMMENT 'Minutes to deduplicate check-ins',
    checkOutDeduplicationMinutes INT DEFAULT 30 COMMENT 'Minutes to deduplicate check-outs',
    isActive BOOLEAN DEFAULT TRUE,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_active (tenantId, isActive)
);

-- Insert default attendance configuration
INSERT INTO StudentAttendanceConfig (tenantId, lateThresholdMinutes, earlyDepartureThresholdMinutes, checkInDeduplicationMinutes, checkOutDeduplicationMinutes, createdBy) 
VALUES (1, 15, 30, 30, 30, 1)
ON DUPLICATE KEY UPDATE 
    lateThresholdMinutes = VALUES(lateThresholdMinutes),
    earlyDepartureThresholdMinutes = VALUES(earlyDepartureThresholdMinutes),
    checkInDeduplicationMinutes = VALUES(checkInDeduplicationMinutes),
    checkOutDeduplicationMinutes = VALUES(checkOutDeduplicationMinutes);

-- Create views for attendance reporting (tenant-agnostic)
CREATE OR REPLACE VIEW v_student_attendance_summary AS
SELECT 
    sa.tenantId,
    sa.studentId,
    s.firstName,
    s.lastName,
    s.regNo,
    s.admissionNumber,
    c.name as className,
    sec.name as sectionName,
    COUNT(CASE WHEN sa.status = 'present' THEN 1 END) as present_days,
    COUNT(CASE WHEN sa.status = 'absent' THEN 1 END) as absent_days,
    COUNT(CASE WHEN sa.status = 'late' THEN 1 END) as late_days,
    COUNT(CASE WHEN sa.status = 'half-day' THEN 1 END) as half_day_days,
    COUNT(*) as total_days,
    ROUND(COUNT(CASE WHEN sa.status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2) as attendance_percentage,
    AVG(sa.lateMinutes) as avg_late_minutes,
    AVG(sa.earlyMinutes) as avg_early_minutes
FROM StudentAttendance sa
JOIN Student s ON sa.studentId = s.id AND sa.tenantId = s.tenantId
JOIN Class c ON sa.classId = c.id AND sa.tenantId = c.tenantId
LEFT JOIN Section sec ON sa.sectionId = sec.id AND sa.tenantId = sec.tenantId
GROUP BY sa.tenantId, sa.studentId, s.firstName, s.lastName, s.regNo, s.admissionNumber, c.name, sec.name;

-- Create view for daily attendance (tenant-agnostic)
CREATE OR REPLACE VIEW v_daily_attendance AS
SELECT 
    sa.tenantId,
    sa.date,
    sa.classId,
    c.name as className,
    sa.sectionId,
    sec.name as sectionName,
    COUNT(*) as total_students,
    COUNT(CASE WHEN sa.status = 'present' THEN 1 END) as present_count,
    COUNT(CASE WHEN sa.status = 'absent' THEN 1 END) as absent_count,
    COUNT(CASE WHEN sa.status = 'late' THEN 1 END) as late_count,
    COUNT(CASE WHEN sa.status = 'half-day' THEN 1 END) as half_day_count,
    ROUND(COUNT(CASE WHEN sa.status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2) as attendance_percentage
FROM StudentAttendance sa
JOIN Class c ON sa.classId = c.id AND sa.tenantId = c.tenantId
LEFT JOIN Section sec ON sa.sectionId = sec.id AND sa.tenantId = sec.tenantId
GROUP BY sa.tenantId, sa.date, sa.classId, c.name, sa.sectionId, sec.name; 