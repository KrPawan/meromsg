# Database Migrations

This directory contains all database migrations for the School Management System. The migrations are organized in a logical order based on dependencies and functionality.

## Migration Structure

### Core System (01-03)
- **01-core-organization.sql** - Foundation tables (Org, CalendarConfig)
- **02-user-management.sql** - User authentication and roles
- **03-organization-structure.sql** - Departments, designations, locations

### Academic System (04-08)
- **04-academic-structure.sql** - Classes, sections, subjects, academic years
- **05-student-management.sql** - Students, guardians, enrollment
- **06-attendance-timetable.sql** - Attendance tracking and timetables
- **07-examination.sql** - Exams and student marks
- **08-assignment.sql** - Homework and assignments

### Financial System (09-10)
- **09-fee-management.sql** - Fee components, structures, estimates
- **10-billing-payment.sql** - Bills, payments, fiscal years

### Configuration (11)
- **11-configuration.sql** - System configurations and numbering

### HRMS System (12-13)
- **12-hrms.sql** - Employee attendance, leave management
- **13-payroll.sql** - Salary components, payroll processing

### Additional Features (14-15)
- **14-shift-management.sql** - Employee and student shifts
- **15-utility.sql** - Import requests, error logging

### Performance & Views (16-18)
- **16-views.sql** - Database views for reporting
- **17-stored-procedures.sql** - Stored procedures for calculations
- **18-indexes.sql** - Performance optimization indexes

## Migration Order

The migrations should be executed in numerical order:

```bash
# Execute all migrations in order
for file in server/migrations/*.sql; do
    mysql -u username -p database_name < "$file"
done
```

## Dependencies

### No Dependencies
- 01-core-organization.sql
- 02-user-management.sql
- 03-organization-structure.sql

### Depend on Core Tables
- 04-academic-structure.sql (depends on Org)
- 05-student-management.sql (depends on Class, Section)
- 06-attendance-timetable.sql (depends on Student, Class, User)
- 07-examination.sql (depends on AcademicYear, Student, Subject)
- 08-assignment.sql (depends on Class, Subject, User)
- 09-fee-management.sql (depends on Class)
- 10-billing-payment.sql (depends on Student, FiscalYearDetail)
- 11-configuration.sql (depends on Class)
- 12-hrms.sql (depends on User, LeaveType)
- 13-payroll.sql (depends on User)
- 14-shift-management.sql (depends on User, Class)
- 15-utility.sql (no dependencies)
- 16-views.sql (depends on all tables)
- 17-stored-procedures.sql (depends on HRMS tables)
- 18-indexes.sql (depends on all tables)

## Features Covered

### School Management
- ✅ Student enrollment and management
- ✅ Class and section management
- ✅ Subject and curriculum management
- ✅ Attendance tracking
- ✅ Timetable management
- ✅ Examination and results
- ✅ Assignment management

### Financial Management
- ✅ Fee structure and components
- ✅ Student billing
- ✅ Payment processing
- ✅ Fiscal year management

### HR Management
- ✅ Employee management
- ✅ Attendance tracking
- ✅ Leave management
- ✅ Payroll processing
- ✅ Shift management

### System Features
- ✅ Multi-tenancy support
- ✅ User authentication and roles
- ✅ Organization structure
- ✅ Configuration management
- ✅ Reporting views
- ✅ Performance optimization

## Usage Examples

### Running Individual Migrations
```bash
# Run only core organization tables
mysql -u username -p database_name < server/migrations/01-core-organization.sql

# Run only HRMS features
mysql -u username -p database_name < server/migrations/12-hrms.sql
```

### Running All Migrations
```bash
# Run all migrations in order
for i in {01..18}; do
    mysql -u username -p database_name < server/migrations/${i}-*.sql
done
```

### Rolling Back Migrations
To rollback specific features, you can create rollback scripts:

```sql
-- Example rollback for HRMS
DROP TABLE IF EXISTS LeaveApplication;
DROP TABLE IF EXISTS LeaveType;
DROP TABLE IF EXISTS EmployeeAttendance;
DROP TABLE IF EXISTS AttendanceConfiguration;
```

## Notes

1. **Multi-tenancy**: All tables include `tenantId` for multi-tenant support
2. **Audit trails**: All tables include `createdBy`, `createdOn`, `updatedBy`, `updatedOn`
3. **Soft deletes**: Consider implementing soft deletes for data retention
4. **Foreign keys**: Application-level validation is used instead of database constraints
5. **Indexes**: Performance indexes are created in migration 18
6. **Views**: Reporting views are created in migration 16
7. **Procedures**: Business logic procedures are created in migration 17

## Database Requirements

- **MySQL 8.0+** or **MariaDB 10.5+**
- **InnoDB** storage engine
- **UTF8MB4** character set
- **JSON** data type support (for configuration fields)

## Security Considerations

1. **Tenant isolation**: Ensure proper tenant filtering in queries
2. **User permissions**: Implement proper role-based access control
3. **Data encryption**: Consider encrypting sensitive data
4. **Audit logging**: Monitor database access and changes
5. **Backup strategy**: Implement regular database backups 