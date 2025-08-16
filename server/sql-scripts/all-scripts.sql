CREATE TABLE IF NOT EXISTS Org (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    shortName VARCHAR(50) NOT NULL,
    establishedOn DATE NOT NULL,
    registrationNumber VARCHAR(50) NULL,
    contactNumber VARCHAR(50) NOT NULL,
    fullAddress VARCHAR(200) NOT NULL,
    logoUrl VARCHAR(500) NULL,
    currency ENUM('INR', 'NRP', 'USD') NOT NULL DEFAULT 'INR',
    calendarType ENUM('AD', 'BS', 'BOTH') NOT NULL DEFAULT 'BOTH',
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS AcademicDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    noOfPeriods INT NOT NULL,
    classCapacity VARCHAR(50) NOT NULL,
    academicYearId INT NULL,
    startDate DATE NULL,
    endDate DATE NULL,
    attendance VARCHAR(50) NOT NULL,
    weekends VARCHAR(100) NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS AttendanceLogs (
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
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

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
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS BillDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    billId INT NOT NULL,
    feeComponentId INT NULL,
    name VARCHAR(100) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Class (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    identifier VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    noOfPeriods INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Section (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Subject (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    bookName VARCHAR(100) NULL,
    bookPublication VARCHAR(100) NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Assignment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    dueDate DATE NOT NULL,
    dueTime TIME NULL,
    attachmentUrl VARCHAR(500) NULL,
    status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS FeeEstimate (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    year INT NOT NULL,
    month INT NOT NULL,
    totalAmount INT NOT NULL,
    feeComponents VARCHAR(1024) NOT NULL,
    billId INT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS FeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NULL,
    occurances VARCHAR(200) NULL DEFAULT '[]',
    isApplicableForAll BOOLEAN NOT NULL DEFAULT FALSE,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS FeeStructure (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    feeComponentId INT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS StudentFeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    feeComponentId INT NOT NULL,
    amount VARCHAR(50) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ExcelImportRequest (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fileName VARCHAR(500) NOT NULL,
    importType VARCHAR(100) NOT NULL,
    headers TEXT NOT NULL,
    records TEXT NOT NULL,
    status ENUM('PROCESSING', 'COMPLETED') DEFAULT 'PROCESSING',
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Guardian (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NULL,
    email VARCHAR(200) NULL,
    phoneNumber VARCHAR(20) NULL,
    currentAddress VARCHAR(100) NULL,
    permanentAddress VARCHAR(100) NULL,
    invitationStatus SMALLINT NOT NULL DEFAULT 0,
    accountStatus SMALLINT NOT NULL DEFAULT 0,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ErrorLogs (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    method VARCHAR(10) NOT NULL,
    url VARCHAR(1000) NOT NULL,
    exception VARCHAR(2048) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS RollNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    prefix VARCHAR(100) NULL,
    suffix VARCHAR(100) NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS BillNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    prefix VARCHAR(100) NULL,
    suffix VARCHAR(100) NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    resetsOn DATE NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ReceiptNumberConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    prefix VARCHAR(100) NULL,
    suffix VARCHAR(100) NULL,
    startingNumber INT NOT NULL,
    lastUsedNumber INT NULL,
    resetsOn DATE NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS FiscalYearDetail (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Designation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Location (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    streetAddress VARCHAR(500) NOT NULL,
    city VARCHAR(500) NOT NULL,
    state VARCHAR(500) NOT NULL,
    postalCode VARCHAR(500) NOT NULL,
    country VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Department (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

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
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Student (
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
    dueAmount INT NOT NULL DEFAULT 0,
    billingStartDate DATE NOT NULL,
    imageUrl VARCHAR(500) NULL,
    lastEstimateGeneratedOn DATE NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS StudentClassMapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS TimeTable (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    sectionId INT NULL,
    day INT NOT NULL,
    periodId INT NOT NULL,
    subjectId INT NOT NULL,
    facultyId INT NOT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS DutySheet (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    day INT NOT NULL,
    periodId INT NOT NULL,
    dutyType VARCHAR(50) NOT NULL,
    location VARCHAR(100) NULL,
    description TEXT NULL,
    isActive BOOLEAN NOT NULL DEFAULT TRUE,
    createdBy INT NOT NULL,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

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
    updatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create SalarySheetItem table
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
    lateEntry INT DEFAULT 0,
    earlyExit INT DEFAULT 0,
    totalDelay INT DEFAULT 0,
    remarks TEXT NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP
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
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP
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
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP
);

-- Attendance Configuration Table
CREATE TABLE IF NOT EXISTS AttendanceConfiguration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId NVARCHAR(64) NOT NULL,
    workingHours DECIMAL(3,1) DEFAULT 8.0,
    lateThreshold INT DEFAULT 15,
    earlyDepartureThreshold INT DEFAULT 30,
    overtimeThreshold DECIMAL(3,1) DEFAULT 8.0,
    weekendDays JSON NULL,
    holidays JSON NULL,
    createdBy INT NOT NULL,
    createdOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy INT NULL,
    updatedOn DATETIME NULL ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS IdCardConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    config JSON NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS PaymentReceiptConfig (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    config JSON NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);



CREATE TABLE IF NOT EXISTS AcademicYear (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(50) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status ENUM('current', 'completed') NOT NULL DEFAULT 'completed',
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS Examination (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    academicYearId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    isFinal BOOLEAN DEFAULT FALSE,
    isUsedInFinalGrade BOOLEAN DEFAULT FALSE,
    weightage DECIMAL(5,2) DEFAULT 0.00,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS StudentExamMark (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    studentId INT NOT NULL,
    examId INT NOT NULL,
    examType ENUM('examination', 'unittest') NOT NULL,
    subjectId INT NOT NULL,
    marksObtained DECIMAL(5,2) NOT NULL,
    maxMarks DECIMAL(5,2) NOT NULL,
    percentage DECIMAL(5,2) GENERATED ALWAYS AS ((marksObtained / maxMarks) * 100) STORED,
    remarks TEXT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS EmployeeShift (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tenantId VARCHAR(64) NOT NULL,
    userId INT NOT NULL,
    shiftStart TIME NOT NULL,
    shiftEnd TIME NOT NULL,
    effectiveFrom DATE NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 

CREATE TABLE IF NOT EXISTS StudentShiftConfig (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(64) NOT NULL,
    startTime TIME NOT NULL,
    endTime TIME NOT NULL,
    effectiveFrom DATE NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ClassShiftOverride (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    shiftId INT NOT NULL,
    startTime TIME NOT NULL,
    endTime TIME NOT NULL,
    effectiveFrom DATE NOT NULL,
    createdBy INT NOT NULL DEFAULT 0,
    createdOn DATETIME NOT NULL DEFAULT NOW(),
    updatedBy INT NOT NULL DEFAULT 0,
    updatedOn DATETIME NOT NULL DEFAULT NOW()
); 

CREATE OR REPLACE VIEW GuardianBasicDetailsView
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
  O.currency,
  O.calendarType,
  COALESCE(AD.weekends, '[]') AS weekends
FROM Guardian G
INNER JOIN Org O ON O.tenantId = G.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = G.tenantId
);

CREATE OR REPLACE VIEW ClassStudentView 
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
    s.billingStartDate,
    s.lastEstimateGeneratedOn
FROM Student s
INNER JOIN StudentClassMapping scm ON scm.studentId = s.id AND scm.tenantId = s.tenantId
INNER JOIN Class c ON c.id = scm.classId AND c.tenantId = s.tenantId
LEFT JOIN Section sec ON sec.id = scm.sectionId AND sec.tenantId = s.tenantId
);

CREATE OR REPLACE VIEW UserBasicDetailsView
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
  O.currency,
  O.calendarType,
  AD.noOfPeriods,
  COALESCE(AD.weekends, '[]') AS weekends
FROM User U
INNER JOIN Org O ON O.tenantId = U.tenantId
LEFT JOIN UserRoleMapping URM ON URM.userId = U.id AND URM.tenantId = U.tenantId
LEFT JOIN UserRole UR ON UR.id = URM.userRoleId AND URM.tenantId = U.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = U.tenantId
);

CREATE OR REPLACE VIEW StudentExamMarkView AS
(SELECT 
    sem.id,
    sem.tenantId,
    sem.studentId,
    s.firstName,
    s.lastName,
    s.regNo,
    s.admissionNumber,
    sem.examId,
    sem.examType,
    CASE 
        WHEN sem.examType = 'examination' THEN e.name
    END as examName,
    sem.subjectId,
    sub.name as subjectName,
    sem.marksObtained,
    sem.maxMarks,
    sem.percentage,
    sem.remarks,
    sem.createdBy,
    sem.createdOn,
    sem.updatedBy,
    sem.updatedOn
FROM StudentExamMark sem
INNER JOIN Student s ON s.id = sem.studentId AND s.tenantId = sem.tenantId
INNER JOIN Subject sub ON sub.id = sem.subjectId AND sub.tenantId = sem.tenantId
LEFT JOIN Examination e ON e.id = sem.examId AND sem.examType = 'examination'
);

-- HRMS Views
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


-- Procedure to calculate attendance percentage for a user in a given month
--CREATE PROCEDURE IF NOT EXISTS CalculateAttendancePercentage(
--    IN p_userId INT,
--    IN p_month INT,
--    IN p_year INT,
--    OUT p_attendance_percentage DECIMAL(5,2)
--)
--BEGIN
--    SELECT 
--        ROUND(COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2)
--    INTO p_attendance_percentage
--    FROM EmployeeAttendance 
--    WHERE userId = p_userId 
--    AND MONTH(date) = p_month 
--    AND YEAR(date) = p_year;
--END;


---- Procedure to get leave balance for a user
--CREATE PROCEDURE IF NOT EXISTS GetLeaveBalance(
--    IN p_userId INT,
--    IN p_year INT
--)
--BEGIN
--    SELECT 
--        lt.name as leave_type,
--        lt.maxDaysPerYear as total_days,
--        COALESCE(COUNT(CASE WHEN la.status = 'approved' THEN 1 END), 0) as used_days,
--        lt.maxDaysPerYear - COALESCE(COUNT(CASE WHEN la.status = 'approved' THEN 1 END), 0) as remaining_days
--    FROM LeaveType lt
--    LEFT JOIN LeaveApplication la ON lt.id = la.leaveTypeId 
--        AND la.userId = p_userId 
--        AND YEAR(la.startDate) = p_year
--    WHERE lt.tenantId = 1
--    GROUP BY lt.id, lt.name, lt.maxDaysPerYear;
--END;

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
    INDEX idx_device (deviceId)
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
    INDEX idx_date_status (date, status)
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


CREATE OR REPLACE VIEW PaymentView AS
SELECT
   P.id,
   P.tenantId,
   P.receiptNumber,
   P.fiscalYearId,
   P.billId,
   B.billNumber,
   P.amount,
   P.paidBy,
   P.paidOn,
   P.paymentMethod,
   P.transactionId,
   P.recievedBy
FROM Payment P
LEFT JOIN Billing B ON B.id = P.billId AND B.tenantId = P.tenantId;