-- =====================================================
-- MIGRATION: Fix Attendance Configuration
-- =====================================================
-- This migration ensures attendance configuration exists
-- =====================================================

-- Insert default attendance configuration if it doesn't exist
INSERT INTO StudentAttendanceConfig (
    tenantId, 
    lateThresholdMinutes, 
    earlyDepartureThresholdMinutes, 
    checkInDeduplicationMinutes, 
    checkOutDeduplicationMinutes, 
    isActive, 
    createdBy, 
    createdOn
) VALUES (
    1, 
    15, 
    30, 
    30, 
    30, 
    1, 
    1, 
    NOW()
) ON DUPLICATE KEY UPDATE 
    lateThresholdMinutes = VALUES(lateThresholdMinutes),
    earlyDepartureThresholdMinutes = VALUES(earlyDepartureThresholdMinutes),
    checkInDeduplicationMinutes = VALUES(checkInDeduplicationMinutes),
    checkOutDeduplicationMinutes = VALUES(checkOutDeduplicationMinutes),
    isActive = VALUES(isActive); 