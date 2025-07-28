-- =====================================================
-- MIGRATION: Payroll Tables
-- =====================================================
-- This migration creates tables for payroll management
-- including salary components, employee salaries, and salary sheets
-- =====================================================

-- Salary component table for different salary components
CREATE TABLE IF NOT EXISTS SalaryComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    componentType VARCHAR(50) NOT NULL,
    calculationType VARCHAR(50) NOT NULL,
    value VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Employee salary table for individual employee salary structure
CREATE TABLE IF NOT EXISTS EmployeeSalary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    basicSalary DECIMAL(10,2) NOT NULL DEFAULT 0,
    salaryStructure JSON NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Salary sheet table for monthly salary sheets
CREATE TABLE IF NOT EXISTS SalarySheet (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    month INT NOT NULL,
    year INT NOT NULL,
    status ENUM('DRAFT', 'APPROVED', 'PAID') DEFAULT 'DRAFT',
    totalAmount DECIMAL(10,2) DEFAULT 0.00,
    approvedBy INT,
    approvedOn DATETIME,
    generatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    processedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    type VARCHAR(50) DEFAULT 'REGULAR' COMMENT 'Type of salary sheet (REGULAR, ATTENDANCE_BASED)',
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Salary sheet item table for individual employee salary entries
CREATE TABLE IF NOT EXISTS SalarySheetItem (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    salarySheetId INT NOT NULL,
    userId INT NOT NULL,
    basicSalary DECIMAL(10,2) DEFAULT 0.00,
    allowances JSON NULL,
    deductions JSON NULL,
    bonuses JSON NULL,
    totalSalary DECIMAL(10,2) DEFAULT 0.00,
    netSalary DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('PENDING', 'APPROVED', 'PAID') DEFAULT 'PENDING',
    attendanceData JSON NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
); 