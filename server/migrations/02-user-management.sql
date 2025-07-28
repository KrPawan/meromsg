-- =====================================================
-- MIGRATION: User Management Tables
-- =====================================================
-- This migration creates all user-related tables including
-- authentication, roles, and account verification
-- =====================================================

-- Main user table for all system users (staff, teachers, etc.)
CREATE TABLE IF NOT EXISTS User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    email VARCHAR(200) NULL,
    phoneNumber VARCHAR(20) NULL,
    dateOfBirth VARCHAR(20) NULL,
    dateOfJoining VARCHAR(20) NULL,
    emergencyContact VARCHAR(100) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    designationId INT NULL,
    departmentId INT NULL,
    locationId INT NULL,
    educationDetails VARCHAR(2000) NULL,
    experienceDetails VARCHAR(2000) NULL,
    invitationStatus SMALLINT NOT NULL DEFAULT 0,
    accountStatus SMALLINT NOT NULL DEFAULT 0,
    imageUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- OAuth user table for authentication
CREATE TABLE IF NOT EXISTS OAuthUser (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT(11) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phoneNumber VARCHAR(50) UNIQUE,
    hashedPassword VARCHAR(500),
    userType SMALLINT NOT NULL,
    status SMALLINT NOT NULL
);

-- User roles for permission management
CREATE TABLE IF NOT EXISTS UserRole (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NULL,
    permissions VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- User role mapping table
CREATE TABLE IF NOT EXISTS UserRoleMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    userRoleId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

-- Account verification requests for email/phone verification
CREATE TABLE IF NOT EXISTS AccountVerificationRequest (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NULL,
    userId INT NOT NULL,
    identifier VARCHAR(64) NOT NULL DEFAULT(UUID()),
    userType SMALLINT NOT NULL,
    actionType SMALLINT NOT NULL,
    expiresIn VARCHAR(20) NULL DEFAULT(24),
    createdBy INT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW()
); 