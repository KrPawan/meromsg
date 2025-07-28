-- =====================================================
-- MIGRATION: Database Views
-- =====================================================
-- This migration creates database views for easier data access
-- and reporting across different tables
-- =====================================================

-- Guardian basic details view with organization information
CREATE OR REPLACE VIEW GuardianBasicDetailsView AS
SELECT
  G.id as userId,
  G.tenantId,
  G.firstName,
  G.lastName,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  O.fullAddress AS orgFullAddress,
  O.currency,
  COALESCE(AD.weekends, '[]') AS weekends
FROM Guardian G
INNER JOIN Org O ON O.tenantId = G.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = G.tenantId;

-- Class student view for student enrollment information
CREATE OR REPLACE VIEW ClassStudentView AS
SELECT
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
LEFT JOIN Section sec ON sec.id = scm.sectionId AND sec.tenantId = s.tenantId;

-- User basic details view with role and organization information
CREATE OR REPLACE VIEW UserBasicDetailsView AS
SELECT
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
  AD.noOfPeriods,
  COALESCE(AD.weekends, '[]') AS weekends
FROM User U
INNER JOIN Org O ON O.tenantId = U.tenantId
LEFT JOIN UserRoleMapping URM ON URM.userId = U.id AND URM.tenantId = U.tenantId
LEFT JOIN UserRole UR ON UR.id = URM.userRoleId AND URM.tenantId = U.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = U.tenantId;

-- Student exam mark view for examination results
CREATE OR REPLACE VIEW StudentExamMarkView AS
SELECT 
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
LEFT JOIN Examination e ON e.id = sem.examId AND sem.examType = 'examination';

-- Employee attendance summary view for HR reporting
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

-- Leave balance summary view for HR reporting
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