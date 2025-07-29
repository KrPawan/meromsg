-- =====================================================
-- MIGRATION: Fix Fee Tables - Targeted Schema Alignment
-- =====================================================
-- This migration fixes the actual schema mismatches found
-- in the fee tables to align with all_in_one.sql
-- =====================================================

-- Fix FeeStructure table - remove extra columns (only if they exist)
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'FeeStructure' AND COLUMN_NAME = 'academicYearId') > 0,
    'ALTER TABLE FeeStructure DROP COLUMN academicYearId',
    'SELECT "academicYearId column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'FeeStructure' AND COLUMN_NAME = 'description') > 0,
    'ALTER TABLE FeeStructure DROP COLUMN description',
    'SELECT "description column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'FeeStructure' AND COLUMN_NAME = 'isActive') > 0,
    'ALTER TABLE FeeStructure DROP COLUMN isActive',
    'SELECT "isActive column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Fix StudentFeeComponent table - remove extra columns (only if they exist)
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'StudentFeeComponent' AND COLUMN_NAME = 'isPaid') > 0,
    'ALTER TABLE StudentFeeComponent DROP COLUMN isPaid',
    'SELECT "isPaid column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'StudentFeeComponent' AND COLUMN_NAME = 'dueDate') > 0,
    'ALTER TABLE StudentFeeComponent DROP COLUMN dueDate',
    'SELECT "dueDate column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Fix FeeEstimate table - remove extra columns (only if they exist)
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'FeeEstimate' AND COLUMN_NAME = 'academicYearId') > 0,
    'ALTER TABLE FeeEstimate DROP COLUMN academicYearId',
    'SELECT "academicYearId column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'FeeEstimate' AND COLUMN_NAME = 'discountAmount') > 0,
    'ALTER TABLE FeeEstimate DROP COLUMN discountAmount',
    'SELECT "discountAmount column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_NAME = 'FeeEstimate' AND COLUMN_NAME = 'netAmount') > 0,
    'ALTER TABLE FeeEstimate DROP COLUMN netAmount',
    'SELECT "netAmount column does not exist" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add indexes for better performance (only if they don't exist)
SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_NAME = 'FeeStructure' AND INDEX_NAME = 'idx_class_component') = 0,
    'ALTER TABLE FeeStructure ADD INDEX idx_class_component (classId, feeComponentId)',
    'SELECT "idx_class_component index already exists" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_NAME = 'StudentFeeComponent' AND INDEX_NAME = 'idx_student_component') = 0,
    'ALTER TABLE StudentFeeComponent ADD INDEX idx_student_component (studentId, feeComponentId)',
    'SELECT "idx_student_component index already exists" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_NAME = 'FeeEstimate' AND INDEX_NAME = 'idx_student_year_month') = 0,
    'ALTER TABLE FeeEstimate ADD INDEX idx_student_year_month (studentId, year, month)',
    'SELECT "idx_student_year_month index already exists" AS message'
));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt; 