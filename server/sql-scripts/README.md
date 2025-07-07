# HRMS SQL Scripts

This directory contains SQL scripts for setting up and managing the HRMS (Human Resource Management System) functionality in the School Management System.

## Files Overview

### 1. `hrms.sql` - Main Setup Script
**Purpose**: Creates all HRMS tables and initial data
**Usage**: Run this script on a fresh database to set up HRMS functionality

**Features**:
- Employee Attendance tracking
- Leave Type management
- Leave Application processing
- Attendance Configuration
- Attendance-based salary calculation
- Integration with existing payroll system

**Tables Created**:
- `EmployeeAttendance` - Daily attendance records
- `LeaveType` - Different types of leave (paid/unpaid)
- `LeaveApplication` - Employee leave requests
- `AttendanceConfiguration` - Attendance rules and settings

**Updates**:
- Adds `attendanceData` column to `SalarySheetItem` table
- Stores attendance information (present/absent days, percentage) in salary calculations

### 2. `hrms-migration.sql` - Migration Script
**Purpose**: Safely adds HRMS functionality to existing databases
**Usage**: Run this script on existing databases that already have payroll functionality

**Features**:
- Safe column addition (checks if columns exist before adding)
- Creates HRMS tables only if they don't exist
- Inserts default data only if it doesn't exist
- Preserves existing data

**Migration Steps**:
1. Adds `attendanceData` column to `SalarySheetItem` table
2. Creates HRMS tables (EmployeeAttendance, LeaveType, LeaveApplication, AttendanceConfiguration)
3. Inserts default leave types and attendance configuration
4. Creates stored procedures and views for attendance calculations

### 3. `hrms-sample-data.sql` - Sample Data
**Purpose**: Provides sample data for testing HRMS functionality
**Usage**: Run after setting up HRMS tables to populate with test data

**Sample Data Includes**:
- Sample employee attendance records
- Sample leave applications
- Various attendance scenarios (present, absent, late, half-day)
- Different leave types and statuses

### 4. `hrms-rollback.sql` - Rollback Script
**Purpose**: Removes HRMS functionality from database
**Usage**: Run to completely remove HRMS functionality (WARNING: Deletes all HRMS data)

**Rollback Steps**:
1. Removes `attendanceData` column from `SalarySheetItem` table
2. Drops all HRMS tables
3. Drops HRMS stored procedures and views
4. Removes all HRMS-related indexes

## Attendance-Based Salary Calculation

The HRMS system now includes attendance-based salary calculation that:

### Features:
- **Present Days Tracking**: Records daily attendance status
- **Absent Days Calculation**: Automatically calculates absent days
- **Late Days Monitoring**: Tracks late arrivals
- **Attendance Percentage**: Calculates overall attendance percentage
- **Salary Adjustment**: Adjusts basic salary and allowances based on attendance
- **Deductions Unchanged**: Deductions remain unaffected by attendance
- **Bonus Preservation**: Bonuses are not affected by attendance

### Salary Calculation Logic:
1. **Basic Salary**: Adjusted based on present days
   - `Basic Salary per Day = Monthly Basic Salary / 30`
   - `Adjusted Basic Salary = Basic Salary per Day × Present Days`

2. **Allowances**: Scaled by attendance percentage
   - `Attendance Percentage = Present Days / Total Working Days`
   - `Adjusted Allowances = Original Allowances × Attendance Percentage`

3. **Deductions**: Remain unchanged (not affected by attendance)

4. **Bonuses**: Remain unchanged (not affected by attendance)

5. **Net Salary Calculation**:
   - `Total Salary = Adjusted Basic Salary + Adjusted Allowances + Bonuses`
   - `Net Salary = Total Salary - Deductions`

### Attendance Data Storage:
The `attendanceData` column in `SalarySheetItem` stores:
```json
{
  "presentDays": 22,
  "absentDays": 3,
  "totalWorkingDays": 25,
  "attendancePercentage": 88.0,
  "lateDays": 2
}
```

## Usage Instructions

### For New Installations:
1. Run `hrms.sql` to create all tables and initial data
2. (Optional) Run `hrms-sample-data.sql` for test data

### For Existing Installations:
1. Run `hrms-migration.sql` to add HRMS functionality
2. (Optional) Run `hrms-sample-data.sql` for test data

### For Rollback:
1. Run `hrms-rollback.sql` to remove HRMS functionality

## Database Requirements

- MySQL 5.7+ or MariaDB 10.2+
- JSON column support (for attendanceData)
- ENUM support for status fields
- Foreign key support

## Security Notes

- All scripts use parameterized queries to prevent SQL injection
- Tenant-based data isolation is implemented
- Proper indexing for performance optimization
- Foreign key constraints for data integrity

## Performance Considerations

- Indexes are created on frequently queried columns
- Composite indexes for multi-column queries
- JSON column for flexible attendance data storage
- Efficient stored procedures for complex calculations

## Integration Points

The HRMS system integrates with:
- **Payroll System**: Attendance affects salary calculations
- **User Management**: Employee data from user tables
- **Dashboard**: Real-time attendance statistics
- **Reports**: Attendance and leave reports

## Troubleshooting

### Common Issues:
1. **Column Already Exists**: Migration script handles this automatically
2. **Foreign Key Errors**: Ensure tables are created in correct order
3. **JSON Column Issues**: Ensure MySQL version supports JSON columns
4. **Permission Errors**: Ensure database user has necessary privileges

### Verification Steps:
1. Check if `attendanceData` column exists in `SalarySheetItem` table
2. Verify HRMS tables are created successfully
3. Test attendance-based salary calculation
4. Verify sample data is inserted correctly 