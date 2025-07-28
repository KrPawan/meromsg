-- Declare and assign a UUID to the variable
SET @newTenantId = UUID();
SET @email = 'admin@gmail.com' COLLATE utf8mb4_unicode_ci;
SET @password = 'admin';

-- Insert into Org
INSERT IGNORE INTO Org (
    tenantId, fullName, shortName, establishedOn, registrationNumber, contactNumber, fullAddress, currency, createdBy, createdOn, updatedBy, updatedOn
)
VALUES (
    @newTenantId, 'Nidhi Tech Labs', 'N.T.L', '01-01-1990', '98765678', '0987654321', 'Birgunj, Nepal', 'INR', '0', NOW(), '0', NOW()
);

-- Insert into UserRole
INSERT IGNORE INTO UserRole (
    tenantId, name, description, permissions, createdBy, createdOn, updatedBy, updatedOn
)
VALUES (
    @newTenantId, 'Default Admin Role', 'This is default admin role',
    '["STUDENTS.MANAGE","STUDENTS.MARKATTENDANCE","FINANCE.COLLECTFEE","STAFFS.MANAGE","CLASSES.MANAGE","CLASSES.MANAGESCHEDULE","FINANCE.MANAGEFEESTRUCTURE"]',
    '0', NOW(), '0', NOW()
);

-- Insert into User
INSERT IGNORE INTO User (
    tenantId, firstName, lastName, email, phoneNumber, dateOfBirth, dateOfJoining, emergencyContact, currentAddress, permanentAddress, 
    designationId, departmentId, locationId, educationDetails, experienceDetails, invitationStatus, accountStatus, createdBy, createdOn, updatedBy, updatedOn
)
VALUES (
    @newTenantId, 'Admin', 'Kumar', @email, '0987654321', '1990-01-01', '2020-01-01', '0987654321', 'Nepal', 'Nepal',
    0, 0, 0, '[]', '[]', 1, 1, 0, NOW(), 0, NOW()
);

-- Insert into UserRoleMapping
INSERT IGNORE INTO UserRoleMapping (
    tenantId, userId, userRoleId, createdBy, createdOn, updatedBy, updatedOn
)
VALUES (
    @newTenantId,
    (
        SELECT id
        FROM User
        WHERE email COLLATE utf8mb4_unicode_ci = @email AND tenantId = @newTenantId
        LIMIT 1
    ),
    (
        SELECT id
        FROM UserRole
        WHERE name COLLATE utf8mb4_unicode_ci = 'Default Admin Role' AND tenantId = @newTenantId
        LIMIT 1
    ),
    '0', NOW(), '0', NOW()
);

-- Insert into OAuthUser
INSERT IGNORE INTO OAuthUser (
    tenantId, userId, email, phoneNumber, hashedPassword, userType, status
)
VALUES (
    @newTenantId,
    (
        SELECT id
        FROM User
        WHERE email COLLATE utf8mb4_unicode_ci = @email
        ORDER BY id DESC
        LIMIT 1
    ),
    @email, '0987654321', @password, 1, 1
);

-- Insert default leave types
INSERT INTO LeaveType (tenantId, name, description, isPaid, maxDaysPerYear, color, createdBy) VALUES
(@newTenantId, 'Sick Leave', 'Medical leave for illness or health issues', TRUE, 15, '#EF4444', 1),
(@newTenantId, 'Casual Leave', 'Personal leave for urgent matters', FALSE, 10, '#F59E0B', 1),
(@newTenantId, 'Annual Leave', 'Regular vacation leave', TRUE, 21, '#10B981', 1),
(@newTenantId, 'Maternity Leave', 'Leave for expecting mothers', TRUE, 90, '#EC4899', 1),
(@newTenantId, 'Paternity Leave', 'Leave for new fathers', TRUE, 15, '#8B5CF6', 1),
(@newTenantId, 'Bereavement Leave', 'Leave for family bereavement', TRUE, 7, '#6B7280', 1),
(@newTenantId, 'Study Leave', 'Leave for educational purposes', FALSE, 5, '#3B82F6', 1),
(@newTenantId, 'Unpaid Leave', 'Leave without pay', FALSE, 30, '#DC2626', 1);

-- Insert default attendance configuration
INSERT INTO AttendanceConfiguration (tenantId, workingHours, lateThreshold, earlyDepartureThreshold, overtimeThreshold, weekendDays, holidays, createdBy) VALUES
(@newTenantId, 8.0, 15, 30, 8.0, '[0,6]', '[]', 1);
