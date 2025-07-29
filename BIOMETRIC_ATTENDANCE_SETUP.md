# Biometric Attendance System Setup Guide

## Overview

This biometric attendance system is designed to work with ZKTeco devices and provides comprehensive attendance tracking for students. The system handles check-in/check-out logic, late/early detection, and multiple attendance records per day.

## Features

### ✅ Implemented Features
- **Device Management**: Register and manage ZKTeco biometric devices
- **Student Registration**: Link students to their biometric IDs
- **Automatic Processing**: Process raw biometric data into attendance records
- **Late/Early Detection**: Automatically detect late arrivals and early departures
- **Deduplication**: Handle multiple check-ins/check-outs within configurable time windows
- **Configuration Management**: Configure thresholds and settings
- **Reports**: Generate attendance reports and summaries

### 🔄 Business Logic
- **30-minute deduplication**: Multiple check-ins within 30 minutes count as single check-in
- **Shift-based timing**: Uses student shift configurations for late/early detection
- **Multiple records per day**: Tracks all check-ins/check-outs throughout the day
- **Status tracking**: Present, absent, late, half-day status tracking

## Database Schema

### Core Tables
1. **BiometricDevice**: Device configuration and status
2. **StudentBiometricRegistration**: Links students to biometric IDs
3. **BiometricAttendanceLog**: Raw data from devices
4. **StudentAttendance**: Processed attendance records
5. **StudentAttendanceConfig**: System configuration

### Views
- **v_student_attendance_summary**: Student attendance summaries
- **v_daily_attendance**: Daily attendance reports

## API Endpoints

### 1. Biometric Data Reception
```
POST /api/biometric-attendance
Content-Type: application/json

{
  "deviceId": "ZK001",
  "data": [
    {
      "student_id": "12345",
      "status": 1,
      "timestamp": "2024-01-15T08:30:00Z"
    }
  ]
}
```

### 2. Device Management
```
GET    /api/biometric-devices          # List all devices
POST   /api/biometric-devices          # Create device
PUT    /api/biometric-devices/{id}     # Update device
DELETE /api/biometric-devices/{id}     # Delete device
```

### 3. Student Registration
```
GET    /api/student-biometric-registration/{studentId}  # Get registrations
POST   /api/student-biometric-registration              # Register student
PUT    /api/student-biometric-registration/{id}         # Update registration
DELETE /api/student-biometric-registration/{id}         # Delete registration
```

### 4. Attendance Processing
```
GET /api/biometric-attendance?action=process           # Process unprocessed logs
GET /api/biometric-attendance?action=config            # Get configuration
PUT /api/biometric-attendance?action=config            # Update configuration
```

### 5. Reports
```
GET /api/biometric-attendance?action=student-summary&studentId=1&startDate=2024-01-01&endDate=2024-01-31
GET /api/biometric-attendance?action=daily-report&date=2024-01-15
GET /api/biometric-attendance?action=class-attendance&classId=1&date=2024-01-15
```

## Setup Instructions

### 1. Database Migration
Run the biometric attendance migration:
```sql
-- Execute server/migrations/20-biometric-attendance.sql
```

### 2. Device Configuration
1. Register your ZKTeco device in the system
2. Configure the device to send data to your API endpoint
3. Set up the device location and name

### 3. Student Registration
1. Register students with their biometric IDs
2. Link students to their biometric IDs in the system
3. Ensure students are enrolled in classes

### 4. Configuration
Set up attendance configuration:
- Late threshold (default: 15 minutes)
- Early departure threshold (default: 30 minutes)
- Check-in deduplication (default: 30 minutes)
- Check-out deduplication (default: 30 minutes)

## ZKTeco Device Integration

### Expected Data Format
The system expects JSON data from ZKTeco devices in this format:

```json
{
  "deviceId": "ZK001",
  "data": [
    {
      "student_id": "12345",     // Biometric ID from device
      "status": 1,               // 1=CheckIn, 0=CheckOut
      "timestamp": "2024-01-15T08:30:00Z"
    }
  ]
}
```

### Device Configuration
1. **Network Settings**: Configure device to send data to your API endpoint
2. **Data Format**: Ensure device sends data in the expected JSON format
3. **Frequency**: Configure how often device sends data (recommended: every 5-10 minutes)

## Usage Workflow

### 1. Initial Setup
```javascript
// 1. Create device
const device = await biometricAttendanceService.createDeviceAsync({
  deviceId: "ZK001",
  deviceName: "Main Gate Device",
  location: "Main Gate",
  deviceType: "ZKTeco"
});

// 2. Register student
const registration = await biometricAttendanceService.registerStudentBiometricAsync({
  studentId: 1,
  biometricId: "12345",
  deviceId: "ZK001"
});
```

### 2. Data Processing
```javascript
// Process incoming biometric data
const result = await biometricAttendanceService.processBiometricDataAsync({
  deviceId: "ZK001",
  data: [
    {
      student_id: "12345",
      status: 1,
      timestamp: "2024-01-15T08:30:00Z"
    }
  ]
});

// Process unprocessed logs
const processResult = await biometricAttendanceService.processAttendanceAsync();
```

### 3. Reports
```javascript
// Get student attendance summary
const summary = await biometricAttendanceService.getStudentAttendanceSummaryAsync(
  1, "2024-01-01", "2024-01-31"
);

// Get daily report
const dailyReport = await biometricAttendanceService.getDailyAttendanceReportAsync("2024-01-15");
```

## Business Rules

### Check-in/Check-out Logic
1. **First Check-in**: Records the first check-in time of the day
2. **Late Detection**: If first check-in is after shift start + threshold
3. **Deduplication**: Multiple check-ins within 30 minutes count as one
4. **Multiple Records**: All check-ins/check-outs are recorded

### Status Determination
- **Present**: Student has at least one check-in and check-out
- **Late**: First check-in is after shift start + late threshold
- **Half-day**: Student is late AND leaves early
- **Absent**: No check-in recorded for the day

### Shift Integration
- Uses existing student shift configurations
- Supports class-specific shift overrides
- Falls back to global shift settings

## Error Handling

### Common Issues
1. **Device not found**: Ensure device is registered and active
2. **Student not registered**: Register student with biometric ID
3. **Invalid data format**: Check JSON structure from device
4. **Processing errors**: Check logs for detailed error messages

### Troubleshooting
```javascript
// Check device status
const device = await biometricAttendanceService.getDeviceByIdAsync("ZK001");

// Check student registration
const registration = await biometricAttendanceService.getStudentBiometricRegistrationAsync(1);

// Process attendance manually
const result = await biometricAttendanceService.processAttendanceAsync();
```

## Security Considerations

### API Security
- All endpoints require authentication
- Device IDs should be unique and secure
- Biometric IDs should be encrypted in transit

### Data Privacy
- Raw biometric data is stored temporarily
- Processed data is retained for reporting
- Consider data retention policies

## Future Enhancements

### Planned Features
- [ ] Staff/Teacher attendance support
- [ ] Real-time notifications
- [ ] Advanced reporting dashboard
- [ ] Mobile app integration
- [ ] SMS/Email notifications to parents

### Extensibility
The system is designed to be easily extensible for:
- Different biometric device types
- Additional attendance rules
- Custom reporting requirements
- Integration with other systems

## Support

For technical support or questions about the biometric attendance system, please refer to the system documentation or contact the development team.

---

**Note**: This system is designed for student attendance tracking. For staff/teacher attendance, the existing HRMS attendance system should be used or extended with similar biometric capabilities. 