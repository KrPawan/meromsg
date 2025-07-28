-- =====================================================
-- MIGRATION: Billing and Payment Tables
-- =====================================================
-- This migration creates tables for billing and payment management
-- including fee components, billing, and payment tracking
-- =====================================================

-- Fee components for different types of fees
CREATE TABLE IF NOT EXISTS FeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    amount INT NOT NULL,
    isOptional BOOLEAN DEFAULT FALSE,
    isRecurring BOOLEAN DEFAULT TRUE,
    frequency ENUM('one-time', 'monthly', 'quarterly', 'yearly') DEFAULT 'yearly',
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant (tenantId),
    UNIQUE KEY uk_tenant_name (tenantId, name)
);

-- Fee structure for different classes
CREATE TABLE IF NOT EXISTS FeeStructure (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    academicYearId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant_class (tenantId, classId),
    INDEX idx_academic_year (academicYearId)
);

-- Student fee component mapping
CREATE TABLE IF NOT EXISTS StudentFeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    feeComponentId INT NOT NULL,
    amount INT NOT NULL,
    isPaid BOOLEAN DEFAULT FALSE,
    dueDate DATE NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_student (studentId),
    INDEX idx_fee_component (feeComponentId)
);

-- Fee estimate for planning
CREATE TABLE IF NOT EXISTS FeeEstimate (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    academicYearId INT NOT NULL,
    totalAmount INT NOT NULL,
    discountAmount INT NOT NULL DEFAULT 0,
    netAmount INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_student_academic (studentId, academicYearId)
);

-- Fiscal year details for financial periods
CREATE TABLE IF NOT EXISTS FiscalYearDetail (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    isActive BOOLEAN DEFAULT FALSE,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_tenant (tenantId),
    INDEX idx_active (isActive)
);

-- Billing table for student bills
CREATE TABLE IF NOT EXISTS Billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    billNumber VARCHAR(100) NOT NULL,
    fiscalYearId INT NOT NULL,
    studentId INT NOT NULL,
    feeComponents VARCHAR(1024) NOT NULL,
    subTotal INT NOT NULL,
    discountAmount INT NOT NULL DEFAULT 0,
    previousBillDues INT NOT NULL DEFAULT 0,
    totalAmount INT NOT NULL,
    note VARCHAR(1000) NULL,
    amountReceived INT NOT NULL DEFAULT 0,
    status VARCHAR(10) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_student (studentId),
    INDEX idx_fiscal_year (fiscalYearId),
    INDEX idx_status (status)
);

-- Payment table for payment tracking
CREATE TABLE IF NOT EXISTS Payment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    receiptNumber VARCHAR(100) NOT NULL,
    fiscalYearId INT NOT NULL,
    billId INT NOT NULL,
    amount INT NOT NULL,
    paidBy VARCHAR(200) NOT NULL,
    paidOn DATETIME NOT NULL DEFAULT NOW(),
    paymentMethod VARCHAR(100) NOT NULL,
    transactionId VARCHAR(200) NULL,
    recievedBy VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW(),
    INDEX idx_bill (billId),
    INDEX idx_fiscal_year (fiscalYearId)
); 