-- =====================================================
-- MIGRATION: Fix Fee Tables - Targeted Schema Alignment
-- =====================================================
-- This migration fixes the actual schema mismatches found
-- in the fee tables to align with all_in_one.sql
-- =====================================================

-- Fix FeeStructure table - remove extra columns if they exist
-- Note: These statements will fail silently if columns don't exist, which is acceptable

-- Remove academicYearId column from FeeStructure if it exists
ALTER TABLE FeeStructure DROP COLUMN IF EXISTS academicYearId;

-- Remove description column from FeeStructure if it exists  
ALTER TABLE FeeStructure DROP COLUMN IF EXISTS description;

-- Remove isActive column from FeeStructure if it exists
ALTER TABLE FeeStructure DROP COLUMN IF EXISTS isActive;

-- Fix StudentFeeComponent table - remove extra columns if they exist

-- Remove isPaid column from StudentFeeComponent if it exists
ALTER TABLE StudentFeeComponent DROP COLUMN IF EXISTS isPaid;

-- Remove dueDate column from StudentFeeComponent if it exists
ALTER TABLE StudentFeeComponent DROP COLUMN IF EXISTS dueDate;

-- Fix FeeEstimate table - remove extra columns if they exist

-- Remove academicYearId column from FeeEstimate if it exists
ALTER TABLE FeeEstimate DROP COLUMN IF EXISTS academicYearId;

-- Remove discountAmount column from FeeEstimate if it exists
ALTER TABLE FeeEstimate DROP COLUMN IF EXISTS discountAmount;

-- Remove netAmount column from FeeEstimate if it exists
ALTER TABLE FeeEstimate DROP COLUMN IF EXISTS netAmount;

-- Add indexes for better performance (will fail silently if they already exist)

-- Add index for FeeStructure
CREATE INDEX IF NOT EXISTS idx_class_component ON FeeStructure (classId, feeComponentId);

-- Add index for StudentFeeComponent
CREATE INDEX IF NOT EXISTS idx_student_component ON StudentFeeComponent (studentId, feeComponentId);

-- Add index for FeeEstimate
CREATE INDEX IF NOT EXISTS idx_student_year_month ON FeeEstimate (studentId, year, month); 