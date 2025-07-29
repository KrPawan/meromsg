export class BiometricDevice {
    static TableName = "BiometricDevice";
    static Columns = [
        "id", "tenantId", "deviceId", "deviceName", "location", "deviceType", 
        "isActive", "lastSyncTime", "createdBy", "createdOn", "updatedBy", "updatedOn"
    ];
    static PrimaryKey = "id";
}

export class StudentBiometricRegistration {
    static TableName = "StudentBiometricRegistration";
    static Columns = [
        "id", "tenantId", "studentId", "biometricId", "deviceId", "registrationDate",
        "isActive", "createdBy", "createdOn", "updatedBy", "updatedOn"
    ];
    static PrimaryKey = "id";
}

export class BiometricAttendanceLog {
    static TableName = "BiometricAttendanceLog";
    static Columns = [
        "id", "tenantId", "deviceId", "biometricId", "studentId", "timestamp",
        "status", "rawData", "processed", "processedOn", "createdOn"
    ];
    static PrimaryKey = "id";
}

export class StudentAttendance {
    static TableName = "StudentAttendance";
    static Columns = [
        "id", "tenantId", "studentId", "classId", "sectionId", "date",
        "firstCheckIn", "lastCheckOut", "totalCheckIns", "totalCheckOuts",
        "isLate", "isEarly", "lateMinutes", "earlyMinutes", "status",
        "remarks", "biometricLogIds", "createdBy", "createdOn", "updatedBy", "updatedOn"
    ];
    static PrimaryKey = "id";
}

export class StudentAttendanceConfig {
    static TableName = "StudentAttendanceConfig";
    static Columns = [
        "id", "tenantId", "lateThresholdMinutes", "earlyDepartureThresholdMinutes",
        "checkInDeduplicationMinutes", "checkOutDeduplicationMinutes",
        "isActive", "createdBy", "createdOn", "updatedBy", "updatedOn"
    ];
    static PrimaryKey = "id";
}

export class StudentAttendanceSummary {
    static TableName = "v_student_attendance_summary";
    static Columns = [
        "studentId", "firstName", "lastName", "regNo", "admissionNumber",
        "className", "sectionName", "present_days", "absent_days", "late_days",
        "half_day_days", "total_days", "attendance_percentage", "avg_late_minutes", "avg_early_minutes"
    ];
    static PrimaryKey = "studentId";
}

export class DailyAttendance {
    static TableName = "v_daily_attendance";
    static Columns = [
        "date", "classId", "className", "sectionId", "sectionName",
        "total_students", "present_count", "absent_count", "late_count",
        "half_day_count", "attendance_percentage"
    ];
    static PrimaryKey = "date";
} 