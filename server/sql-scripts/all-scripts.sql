CREATE TABLE Org (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    shortName VARCHAR(50) NOT NULL,
    establishedOn VARCHAR(50) NOT NULL,
    registrationNumber VARCHAR(50) NULL,
    contactNumber VARCHAR(50) NOT NULL,
    fullAddress VARCHAR(200) NOT NULL,
    logoUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE OAuthUser (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT(11) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phoneNumber VARCHAR(50) UNIQUE,
    hashedPassword VARCHAR(500),
    userType SMALLINT NOT NULL,
    status SMALLINT NOT NULL
);

CREATE TABLE User (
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
    invitationStatus SMALLINT NOT NULL DEFAULT(0),
    accountStatus SMALLINT NOT NULL DEFAULT(0),
    imageUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE UserRole (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NULL,
    permissions VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE UserRoleMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    userRoleId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE AcademicDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    noOfPeriods INT NOT NULL,
    classCapacity VARCHAR(50) NOT NULL,
    academicYearId INT NULL,
    startDate DATE NULL,
    endDate DATE NULL,
    attendance VARCHAR(50) NOT NULL,
    weekends VARCHAR(100) NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE AttendanceLogs (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    year INT(11) NOT NULL,
    month INT(11) NOT NULL,
    day INT(11) NOT NULL,
    studentId INT(11) NOT NULL,
    classId INT(11) NOT NULL,
    sectionId INT(11) NULL,
    periodId INT(11) NOT NULL,
    subjectId INT(11) NULL,
    status VARCHAR(2) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    billNumber VARCHAR(100) NOT NULL,
    fiscalYearId INT NOT NULL,
    studentId INT NOT NULL,
    feeComponents VARCHAR(1024) NOT NULL,
    subTotal INT NOT NULL,
    discountAmount INT NOT NULL DEFAULT(0),
    previousBillDues INT NOT NULL DEFAULT(0),
    totalAmount INT NOT NULL,
    note VARCHAR(1000) NULL,
    amountReceived INT NOT NULL DEFAULT(0),
    status VARCHAR(10) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Class (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    identifier VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    noOfPeriods INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Section (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Subject (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    bookName VARCHAR(100) NULL,
    bookPublication VARCHAR(100) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE FeeEstimate (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    year INT NOT NULL,
    month INT NOT NULL,
    totalAmount INT NOT NULL,
    feeComponents VARCHAR(1024) NOT NULL,
    billId INT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE FeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NULL,
    occurances VARCHAR(200) NULL DEFAULT('[]'),
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE FeeStructure (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    feeComponentId INT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE ExcelImportRequest (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fileName VARCHAR(500) NOT NULL,
    importType VARCHAR(100) NOT NULL,
    headers VARCHAR(1000) NOT NULL,
    records VARCHAR(2048) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Guardian (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    email VARCHAR(200) NULL,
    phoneNumber VARCHAR(20) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    invitationStatus SMALLINT NOT NULL DEFAULT(0),
    accountStatus SMALLINT NOT NULL DEFAULT(0),
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE ErrorLogs (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    method VARCHAR(10) NOT NULL,
    url VARCHAR(1000) NOT NULL,
    exception VARCHAR(2048) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE RollNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    prefix VARCHAR(100) NOT NULL,
    suffix VARCHAR(100) NOT NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE BillNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    prefix VARCHAR(100) NOT NULL,
    suffix VARCHAR(100) NOT NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    resetsOn DATETIME NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE ReceiptNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    prefix VARCHAR(100) NOT NULL,
    suffix VARCHAR(100) NOT NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    resetsOn DATETIME NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE FiscalYearDetail (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Designation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Location (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    streetAddress VARCHAR(500) NOT NULL,
    city VARCHAR(500) NOT NULL,
    state VARCHAR(500) NOT NULL,
    postalCode VARCHAR(500) NOT NULL,
    country VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Department (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Payment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    receiptNumber VARCHAR(100) NOT NULL,
    fiscalYearId INT NOT NULL,
    billId INT NOT NULL,
    amount INT NOT NULL,
    paidBy VARCHAR(200) NOT NULL,
    paidOn DATETIME NOT NULL DEFAULT(NOW()),
    paymentMethod VARCHAR(100) NOT NULL,
    transactionId VARCHAR(200) NULL,
    recievedBy VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE Student (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    regNo VARCHAR(50) NULL,
    admissionNumber VARCHAR(50) NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    dateOfBirth VARCHAR(20) NULL,
    emergencyContact VARCHAR(100) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    parentId INT NULL,
    importBatchId INT NULL,
    dueAmount INT NOT NULL DEFAULT(0),
    billingStartDate DATETIME NOT NULL DEFAULT(DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY)),
    imageUrl VARCHAR(500) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE StudentClassMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE TimeTable (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    day INT NOT NULL,
    periodId INT NOT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE AccountVerificationRequest (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NULL,
    userId INT NOT NULL,
    identifier VARCHAR(64) NOT NULL DEFAULT(UUID()),
    userType SMALLINT NOT NULL,
    actionType SMALLINT NOT NULL,
    expiresIn VARCHAR(20) NULL DEFAULT(24),
    createdBy INT NULL,
    createdOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE SalaryComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    componentType VARCHAR(50) NOT NULL,
    calculationType VARCHAR(50) NOT NULL,
    value VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE EmployeeSalary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    basicSalary DECIMAL(10,2) NOT NULL DEFAULT(0),
    salaryStructure JSON NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

-- Salary Sheet Tables
-- Create SalarySheet table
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
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_month_year (tenantId, month, year),
    INDEX idx_status (status),
    INDEX idx_created_by (createdBy)
);

-- Create SalarySheetItem table
CREATE TABLE IF NOT EXISTS SalarySheetItem (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    salarySheetId INT NOT NULL,
    userId INT NOT NULL,
    basicSalary DECIMAL(10,2) DEFAULT 0.00,
    allowances JSON,
    deductions JSON,
    bonuses JSON,
    totalSalary DECIMAL(10,2) DEFAULT 0.00,
    netSalary DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('PENDING', 'APPROVED', 'PAID') DEFAULT 'PENDING',
    attendanceData JSON,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT,
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (salarySheetId) REFERENCES SalarySheet(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE,
    INDEX idx_salary_sheet_id (salarySheetId),
    INDEX idx_user_id (userId),
    INDEX idx_status (status)
);

-- Add indexes for better performance
CREATE INDEX idx_salary_sheet_tenant ON SalarySheet(tenantId);
CREATE INDEX idx_salary_sheet_item_tenant ON SalarySheetItem(tenantId); 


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

CREATE TABLE IF NOT EXISTS IdCardConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    config JSON NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE VIEW GuardianBasicDetailsView
AS
(SELECT
  G.id as userId,
  G.tenantId,
  G.firstName,
  G.lastName,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  O.fullAddress AS orgFullAddress,
  COALESCE(AD.weekends, '[]') AS weekends
FROM Guardian G
INNER JOIN Org O ON O.tenantId = G.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = G.tenantId
);

CREATE VIEW ClassStudentView 
AS
(SELECT
    s.id,
    s.tenantId,
    s.regNo,
    s.admissionNumber,
    s.firstName,
    s.lastName,
    s.imageUrl,
    c.name as className,
    sec.name as sectionName,
    scm.classId,
    scm.sectionId,
    s.dateOfBirth,
    s.parentId,
    s.emergencyContact,
    s.currentAddress,
    s.permanentAddress,
    s.dueAmount,
    s.billingStartDate
FROM Student s
INNER JOIN StudentClassMapping scm ON scm.studentId = s.id AND scm.tenantId = s.tenantId
INNER JOIN Class c ON c.id = scm.classId AND c.tenantId = s.tenantId
LEFT JOIN Section sec ON sec.id = scm.sectionId AND sec.tenantId = s.tenantId
);

CREATE VIEW UserBasicDetailsView
AS
(SELECT
  U.id as userId,
  U.tenantId,
  U.firstName,
  U.lastName,
  U.imageUrl,
  COALESCE(UR.permissions, '[]') AS permissions,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  O.fullAddress AS orgFullAddress,
  AD.noOfPeriods,
  COALESCE(AD.weekends, '[]') AS weekends
FROM User U
INNER JOIN Org O ON O.tenantId = U.tenantId
LEFT JOIN UserRoleMapping URM ON URM.userId = u.id AND URM.tenantId = U.tenantId
LEFT JOIN UserRole UR ON UR.id = URM.userRoleId AND URM.tenantId = U.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = U.tenantId
);