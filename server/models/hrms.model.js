export class EmployeeAttendance {
    static TableName = "EmployeeAttendance";
    static Columns = ["id", "tenantId", "userId", "date", "checkIn", "checkOut", "totalHours", "lateEntry", "earlyExit", "totalDelay", "status", "remarks", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class LeaveType {
    static TableName = "LeaveType";
    static Columns = ["id", "tenantId", "name", "description", "isPaid", "maxDaysPerYear", "color", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class LeaveApplication {
    static TableName = "LeaveApplication";
    static Columns = ["id", "tenantId", "userId", "leaveTypeId", "startDate", "endDate", "totalDays", "reason", "status", "approvedBy", "approvedOn", "remarks", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class AttendanceConfiguration {
    static TableName = "AttendanceConfiguration";
    static Columns = ["id", "tenantId", "workingHours", "lateThreshold", "earlyDepartureThreshold", "overtimeThreshold", "weekendDays", "holidays", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class EmployeeShift {
    static TableName = "EmployeeShift";
    static Columns = [
        "id", "tenantId", "userId", "shiftStart", "shiftEnd", "effectiveFrom", "createdBy", "createdOn", "updatedBy", "updatedOn"
    ];
    static PrimaryKey = "id";
} 