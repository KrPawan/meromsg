CREATE TABLE Org (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    fullName VARCHAR(100) NOT NULL,
    shortName VARCHAR(50) NOT NULL,
    establishedOn VARCHAR(50) NOT NULL,
    registrationNumber VARCHAR(50) NULL,
    contactNumber VARCHAR(50) NOT NULL,
    fullAddress VARCHAR(200) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);

CREATE TABLE AcademicDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    noOfPeriods INT NOT NULL,
    classCapacity VARCHAR(50) NOT NULL,
    academicYear VARCHAR(50) NOT NULL,
    attendance VARCHAR(50) NOT NULL,
    weekends VARCHAR(100) NULL,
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

CREATE VIEW ClassStudentView 
AS
(SELECT
    s.id,
    s.tenantId,
    s.regNo,
    s.admissionNumber,
    s.firstName,
    s.lastName,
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

CREATE TABLE FeeComponent (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    payFrequency VARCHAR(50) NOT NULL,
    amount VARCHAR(50) NULL,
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

CREATE TABLE ErrorLogs (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    method VARCHAR(10) NOT NULL,
    url VARCHAR(1000) NOT NULL,
    exception VARCHAR(2048) NOT NULL,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW())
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

CREATE TABLE FiscalYearDetail (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATETIME NOT NULL,
    endDate DATETIME NOT NULL,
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













-- Declare and assign a UUID to the variable
SET @newTenantId = UUID();
SET @email = 'admin@gmail.com';
SET @password = 'admin';

INSERT INTO Org (
    tenantId, fullName, shortName, establishedOn, registrationNumber, contactNumber, fullAddress, createdBy, createdOn, updatedBy, updatedOn
   )
   VALUES (
    @newTenantId, 'Nidhi Tech Labs', 'N.T.L', '01-01-1990', '98765678', '0987654321', 'Birgunj, Nepal', '0', NOW(), '0', NOW()
   );

-- Insert into User table
INSERT INTO User (
    tenantId, firstName, lastName, email, phoneNumber, dateOfBirth, qualification, experience, dateOfJoining,
    specilization, emergencyContact, currentAddress, permanentAddress, createdBy, createdOn, updatedBy, updatedOn
   )
   VALUES (
    @newTenantId, 'Admin', 'Kumar', @email, '0987654321', '1990-01-01', 'B-Tech', '10 years',
    '2020-01-01', 'Math, Science, English', '0987654321', 'Nepal', 'Nepal', 0, NOW(), 0, NOW()
   );

-- Insert into OAuthUser table
INSERT INTO OAuthUser (
    tenantId, userId, email, phoneNumber, hashedPassword, userType, status
   )
   VALUES (
    @newTenantId,
    (SELECT id FROM User WHERE email = @email ORDER BY id DESC LIMIT 1),
    @email, '0987654321', @password, 1, 1
   );