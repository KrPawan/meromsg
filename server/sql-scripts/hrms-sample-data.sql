-- HRMS Sample Data
-- This script inserts sample data for testing HRMS functionality

-- Sample Attendance Records (Last 30 days)
INSERT INTO EmployeeAttendance (tenantId, userId, date, checkIn, checkOut, totalHours, status, remarks, createdBy) VALUES
-- Employee 1 (User ID 1) - Good attendance
(1, 1, DATE_SUB(CURDATE(), INTERVAL 29 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 28 DAY), '08:45:00', '17:15:00', 8.50, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 27 DAY), '09:15:00', '17:00:00', 7.75, 'late', 'Traffic delay', 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 26 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 25 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 24 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 23 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 22 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 21 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 19 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 18 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 17 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 16 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 15 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 14 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 13 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 12 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 11 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 1, CURDATE(), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),

-- Employee 2 (User ID 2) - Some absences and late arrivals
(1, 2, DATE_SUB(CURDATE(), INTERVAL 29 DAY), '09:30:00', '17:00:00', 7.50, 'late', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 28 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 27 DAY), NULL, NULL, 0.00, 'absent', 'Called in sick', 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 26 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 25 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 24 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 23 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 22 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 21 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 19 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 18 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 17 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 16 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 15 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 14 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 13 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 12 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 11 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 9 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 8 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 2, CURDATE(), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),

-- Employee 3 (User ID 3) - Mixed attendance pattern
(1, 3, DATE_SUB(CURDATE(), INTERVAL 29 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 28 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 27 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 26 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 25 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 24 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 23 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 22 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 21 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 19 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 18 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 17 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 16 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 15 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 14 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 13 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 12 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 11 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 9 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 8 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1),
(1, 3, CURDATE(), '09:00:00', '17:00:00', 8.00, 'present', NULL, 1);

-- Sample Leave Applications
INSERT INTO LeaveApplication (tenantId, userId, leaveTypeId, startDate, endDate, totalDays, reason, status, approvedBy, approvedOn, remarks, createdBy) VALUES
-- Approved leave applications
(1, 1, 3, DATE_SUB(CURDATE(), INTERVAL 25 DAY), DATE_SUB(CURDATE(), INTERVAL 23 DAY), 3, 'Family vacation', 'approved', 1, DATE_SUB(CURDATE(), INTERVAL 26 DAY), 'Approved for family vacation', 1),
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL 27 DAY), DATE_SUB(CURDATE(), INTERVAL 27 DAY), 1, 'Not feeling well', 'approved', 1, DATE_SUB(CURDATE(), INTERVAL 28 DAY), 'Approved - get well soon', 1),
(1, 3, 2, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_SUB(CURDATE(), INTERVAL 15 DAY), 1, 'Personal emergency', 'approved', 1, DATE_SUB(CURDATE(), INTERVAL 16 DAY), 'Approved for personal emergency', 1),

-- Pending leave applications
(1, 1, 3, DATE_ADD(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 12 DAY), 3, 'Summer vacation', 'pending', NULL, NULL, NULL, 1),
(1, 2, 1, DATE_ADD(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 5 DAY), 1, 'Medical appointment', 'pending', NULL, NULL, NULL, 1),
(1, 3, 2, DATE_ADD(CURDATE(), INTERVAL 20 DAY), DATE_ADD(CURDATE(), INTERVAL 20 DAY), 1, 'Personal matter', 'pending', NULL, NULL, NULL, 1),

-- Rejected leave applications
(1, 1, 3, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY), 3, 'Holiday trip', 'rejected', 1, DATE_SUB(CURDATE(), INTERVAL 11 DAY), 'Rejected - insufficient notice', 1),
(1, 2, 2, DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY), 1, 'Personal work', 'rejected', 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Rejected - not urgent', 1);

-- Update attendance configuration with sample holidays
UPDATE AttendanceConfiguration 
SET holidays = '[
    {"date": "2024-01-01", "name": "New Year Day"},
    {"date": "2024-01-26", "name": "Republic Day"},
    {"date": "2024-08-15", "name": "Independence Day"},
    {"date": "2024-10-02", "name": "Gandhi Jayanti"},
    {"date": "2024-12-25", "name": "Christmas Day"}
]'
WHERE tenantId = 1; 