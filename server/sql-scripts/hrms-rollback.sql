-- HRMS Rollback Script
-- This script removes HRMS functionality from the database
-- WARNING: This will delete all HRMS data permanently

-- Remove attendanceData column from SalarySheetItem if it exists
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = 'SalarySheetItem' 
     AND COLUMN_NAME = 'attendanceData') > 0,
    'ALTER TABLE SalarySheetItem DROP COLUMN attendanceData',
    'SELECT "attendanceData column does not exist"'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Drop stored procedures
DROP PROCEDURE IF EXISTS CalculateAttendancePercentage;
DROP PROCEDURE IF EXISTS GetLeaveBalance;

-- Drop views
DROP VIEW IF EXISTS v_employee_attendance_summary;
DROP VIEW IF EXISTS v_leave_balance_summary;

-- Drop indexes
DROP INDEX IF EXISTS idx_attendance_user_date ON EmployeeAttendance;
DROP INDEX IF EXISTS idx_leave_app_user_status ON LeaveApplication;
DROP INDEX IF EXISTS idx_leave_app_dates ON LeaveApplication;
DROP INDEX IF EXISTS idx_salary_sheet_type ON SalarySheet;

-- Drop HRMS tables (in reverse order due to foreign key constraints)
DROP TABLE IF EXISTS LeaveApplication;
DROP TABLE IF EXISTS LeaveType;
DROP TABLE IF EXISTS EmployeeAttendance;
DROP TABLE IF EXISTS AttendanceConfiguration;

-- Note: This script will permanently delete all HRMS data
-- Make sure to backup your data before running this script 