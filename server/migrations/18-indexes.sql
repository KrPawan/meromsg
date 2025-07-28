-- =====================================================
-- MIGRATION: Performance Indexes
-- =====================================================
-- This migration creates indexes for better query performance
-- across different tables and common query patterns
-- =====================================================

-- Employee attendance indexes for attendance queries
CREATE INDEX IF NOT EXISTS idx_attendance_user_date ON EmployeeAttendance (userId, date);

-- Leave application indexes for leave management queries
CREATE INDEX IF NOT EXISTS idx_leave_app_user_status ON LeaveApplication (userId, status);
CREATE INDEX IF NOT EXISTS idx_leave_app_dates ON LeaveApplication (startDate, endDate);

-- Salary sheet indexes for payroll queries
CREATE INDEX IF NOT EXISTS idx_salary_sheet_type ON SalarySheet (type);

-- Student class mapping indexes for enrollment queries
CREATE INDEX IF NOT EXISTS idx_student_class_mapping ON StudentClassMapping (studentId, classId);

-- Billing indexes for financial queries
CREATE INDEX IF NOT EXISTS idx_billing_student_status ON Billing (studentId, status);
CREATE INDEX IF NOT EXISTS idx_billing_fiscal_year ON Billing (fiscalYearId);

-- Payment indexes for payment tracking
CREATE INDEX IF NOT EXISTS idx_payment_bill_id ON Payment (billId);
CREATE INDEX IF NOT EXISTS idx_payment_fiscal_year ON Payment (fiscalYearId);

-- User role mapping indexes for permission queries
CREATE INDEX IF NOT EXISTS idx_user_role_mapping ON UserRoleMapping (userId, userRoleId);

-- Time table indexes for schedule queries
CREATE INDEX IF NOT EXISTS idx_timetable_class_section ON TimeTable (classId, sectionId);
CREATE INDEX IF NOT EXISTS idx_timetable_day_period ON TimeTable (day, periodId);

-- Assignment indexes for assignment queries
CREATE INDEX IF NOT EXISTS idx_assignment_class_subject ON Assignment (classId, subjectId);
CREATE INDEX IF NOT EXISTS idx_assignment_faculty ON Assignment (facultyId);

-- Examination indexes for exam queries
CREATE INDEX IF NOT EXISTS idx_examination_academic_year ON Examination (academicYearId);

-- Student exam mark indexes for result queries
CREATE INDEX IF NOT EXISTS idx_student_exam_mark_student ON StudentExamMark (studentId, examId);
CREATE INDEX IF NOT EXISTS idx_student_exam_mark_subject ON StudentExamMark (subjectId);

-- Fee structure indexes for fee queries
CREATE INDEX IF NOT EXISTS idx_fee_structure_class ON FeeStructure (classId);

-- Student fee component indexes for individual fee queries
CREATE INDEX IF NOT EXISTS idx_student_fee_component ON StudentFeeComponent (studentId, feeComponentId); 