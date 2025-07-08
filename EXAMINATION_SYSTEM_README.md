# Examination System Implementation

This document describes the implementation of the examination and unit test management system for the school management system.

## Overview

The examination system allows users to:
1. Configure multiple examinations per academic year
2. Configure unit tests per class
3. Set examination dates and weightage for final grade calculation
4. Enter and manage student marks for examinations and unit tests
5. View detailed reports of student performance

## Database Schema

### Tables Created

#### 1. Examination Table
```sql
CREATE TABLE Examination (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    academicYear VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    isFinal BOOLEAN DEFAULT FALSE,
    isUsedInFinalGrade BOOLEAN DEFAULT FALSE,
    weightage DECIMAL(5,2) DEFAULT 0.00,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW())
);
```

#### 2. UnitTest Table
```sql
CREATE TABLE UnitTest (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64) NOT NULL,
    classId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    isUsedInFinalGrade BOOLEAN DEFAULT FALSE,
    weightage DECIMAL(5,2) DEFAULT 0.00,
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW()),
    FOREIGN KEY (classId) REFERENCES Class(id) ON DELETE CASCADE
);
```

#### 3. StudentExamMark Table
```sql
CREATE TABLE StudentExamMark (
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
    createdBy INT NOT NULL DEFAULT(0),
    createdOn DATETIME NOT NULL DEFAULT(NOW()),
    updatedBy INT NOT NULL DEFAULT(0),
    updatedOn DATETIME NOT NULL DEFAULT(NOW()),
    FOREIGN KEY (studentId) REFERENCES Student(id) ON DELETE CASCADE,
    FOREIGN KEY (subjectId) REFERENCES Subject(id) ON DELETE CASCADE,
    UNIQUE KEY uk_student_exam_subject (studentId, examId, examType, subjectId)
);
```

#### 4. StudentExamMarkView (View)
A database view that provides detailed information including student names, exam names, and subject names.

## Features Implemented

### 1. Examination Configuration
- **Location**: `/settings/examination`
- **Features**:
  - Add/Edit/Delete examinations
  - Set academic year, start date, end date
  - Configure if it's a final examination
  - Set weightage for final grade calculation
  - Mark if used in final grade calculation

### 2. Unit Test Configuration
- **Location**: `/settings/examination` (Unit Tests tab)
- **Features**:
  - Add/Edit/Delete unit tests per class
  - Set start date, end date
  - Configure weightage for final grade calculation
  - Mark if used in final grade calculation

### 3. Student Marks Entry
- **Location**: `/examination/marks`
- **Features**:
  - Select class, exam type (examination/unit test), specific exam, and subject
  - Enter marks for each student in the class
  - Automatic percentage calculation
  - Bulk save/update operations
  - Remarks field for additional notes

## API Endpoints

### Examination Management
- `GET /api/examination` - Get all examinations
- `GET /api/examination?id={id}` - Get examination by ID
- `GET /api/examination?academicYear={year}` - Get examinations by academic year
- `POST /api/examination` - Create new examination
- `PUT /api/examination?id={id}` - Update examination
- `DELETE /api/examination?id={id}` - Delete examination

### Unit Test Management
- `GET /api/examination/unittest` - Get all unit tests
- `GET /api/examination/unittest?id={id}` - Get unit test by ID
- `GET /api/examination/unittest?classId={classId}` - Get unit tests by class
- `POST /api/examination/unittest` - Create new unit test
- `PUT /api/examination/unittest?id={id}` - Update unit test
- `DELETE /api/examination/unittest?id={id}` - Delete unit test

### Student Marks Management
- `GET /api/examination/marks` - Get all student marks
- `GET /api/examination/marks?studentId={studentId}` - Get marks by student
- `GET /api/examination/marks?examId={examId}&examType={type}` - Get marks by exam
- `GET /api/examination/marks?examId={examId}&examType={type}&subjectId={subjectId}` - Get marks by exam and subject
- `POST /api/examination/marks` - Create student mark
- `PUT /api/examination/marks?id={id}` - Update student mark
- `DELETE /api/examination/marks?id={id}` - Delete student mark

### Bulk Operations
- `POST /api/examination/marks/bulk` - Save multiple marks
- `PUT /api/examination/marks/bulk` - Update multiple marks

### View Operations
- `GET /api/examination/marks/view` - Get detailed marks view
- `GET /api/examination/marks/view?studentId={studentId}` - Get detailed marks by student
- `GET /api/examination/marks/view?examId={examId}&examType={type}` - Get detailed marks by exam

## Files Created/Modified

### Backend Files
1. `server/sql-scripts/examination-system.sql` - Database schema
2. `server/models/examination.model.js` - Data models
3. `server/models/index.js` - Updated exports
4. `server/repository/examination.repository.js` - Data access layer
5. `server/repository/index.js` - Updated exports

### Frontend Files
1. `src/services/examination.service.js` - API service
2. `src/services/index.js` - Updated exports
3. `src/pages/api/examination.js` - Main examination API
4. `src/pages/api/examination/unittest.js` - Unit test API
5. `src/pages/api/examination/marks.js` - Marks API
6. `src/pages/api/examination/marks/bulk.js` - Bulk marks API
7. `src/pages/api/examination/marks/view.js` - Marks view API
8. `src/pages/settings/examination/index.js` - Examination configuration page
9. `src/pages/examination/marks/index.js` - Marks entry page
10. `src/shared/modals/add-update-examination.modal.js` - Examination modal
11. `src/shared/modals/add-update-unittest.modal.js` - Unit test modal
12. `src/shared/modals/index.js` - Updated exports
13. `src/shared/layouts/sidebar.component.js` - Updated navigation

## Usage Instructions

### Setting Up Examinations
1. Navigate to **Settings > Examinations**
2. Click **Add Examination** to create a new examination
3. Fill in the required details:
   - Examination name
   - Academic year
   - Start and end dates
   - Weightage percentage
   - Check if it's a final examination
   - Check if used in final grade calculation

### Setting Up Unit Tests
1. Navigate to **Settings > Examinations**
2. Switch to the **Unit Tests** tab
3. Click **Add Unit Test** to create a new unit test
4. Fill in the required details:
   - Unit test name
   - Select class
   - Start and end dates
   - Weightage percentage
   - Check if used in final grade calculation

### Entering Student Marks
1. Navigate to **Marks Entry** from the main menu
2. Select the class, exam type, specific exam, and subject
3. Enter marks for each student:
   - Marks obtained
   - Maximum marks (defaults to 100)
   - Optional remarks
4. Click **Save Marks** to save all entries

## Key Features

### Data Validation
- Required field validation
- Date range validation (end date must be after start date)
- Weightage range validation (0-100%)
- Marks validation (marks obtained cannot exceed max marks)

### Bulk Operations
- Save multiple student marks at once
- Update existing marks efficiently
- Automatic percentage calculation

### User Interface
- Responsive design with dark mode support
- Tabbed interface for examinations and unit tests
- Modal dialogs for add/edit operations
- Confirmation dialogs for delete operations
- Real-time form validation

### Database Features
- Foreign key constraints for data integrity
- Unique constraints to prevent duplicate entries
- Generated columns for automatic percentage calculation
- Comprehensive indexing for performance
- Audit trail with created/updated timestamps

## Future Enhancements

1. **Grade Calculation**: Implement automatic final grade calculation based on configured weightages
2. **Report Generation**: Add comprehensive reports for student performance
3. **Bulk Import**: Allow importing marks from Excel/CSV files
4. **Notifications**: Send notifications for upcoming examinations
5. **Analytics**: Add performance analytics and trends
6. **Mobile Support**: Optimize for mobile devices

## Technical Notes

- The system uses the existing authentication and authorization framework
- All operations are tenant-aware for multi-tenant support
- Database operations use the existing Database class pattern
- Frontend follows the existing component and service patterns
- API endpoints follow RESTful conventions
- Error handling and validation are consistent with existing patterns 