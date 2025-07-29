# Biometric Attendance API Testing Guide

## Overview
This guide provides comprehensive testing instructions for the Biometric Attendance API endpoints.

## Prerequisites
1. **Server Running**: Ensure your Next.js server is running on `http://localhost:3000`
2. **Authentication**: You need a valid authentication token
3. **Database**: Ensure all migrations have been run successfully

## Quick Test Methods

### Method 1: Using the Test Script (Recommended)
```bash
# Install axios if not already installed
npm install axios

# Run the test script
node test-biometric-api.js
```

### Method 2: Using cURL
```bash
# Make the script executable
chmod +x test-api-curl.sh

# Run the cURL test script
./test-api-curl.sh
```

### Method 3: Using Postman
1. Import the `Biometric-Attendance-API.postman_collection.json` file
2. Set up environment variables:
   - `base_url`: `http://localhost:3000`
   - `auth_token`: Your authentication token
3. Run the collection

## Manual Testing Steps

### Step 1: Test Device Management

#### Create a Device
```bash
curl -X POST "http://localhost:3000/api/biometric-devices" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "name": "Main Gate Device",
    "location": "Main Gate",
    "isActive": true
  }'
```

#### Get All Devices
```bash
curl -X GET "http://localhost:3000/api/biometric-devices" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Step 2: Test Student Registration

#### Register a Student
```bash
curl -X POST "http://localhost:3000/api/student-biometric-registration" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "studentId": 1,
    "biometricId": "BIO001",
    "deviceId": "DEVICE001",
    "isActive": true
  }'
```

#### Get All Registrations
```bash
curl -X GET "http://localhost:3000/api/student-biometric-registration" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Step 3: Test Biometric Data Submission

#### Submit Check-in Data
```bash
curl -X POST "http://localhost:3000/api/biometric-attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "data": [
      {
        "studentId": "1",
        "status": 1,
        "timestamp": "2024-01-15T08:30:00.000Z"
      }
    ]
  }'
```

#### Submit Check-out Data
```bash
curl -X POST "http://localhost:3000/api/biometric-attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "data": [
      {
        "studentId": "1",
        "status": 0,
        "timestamp": "2024-01-15T16:30:00.000Z"
      }
    ]
  }'
```

### Step 4: Test Attendance Processing

#### Process Attendance
```bash
curl -X GET "http://localhost:3000/api/biometric-attendance?action=process" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Student Summary
```bash
curl -X GET "http://localhost:3000/api/biometric-attendance?action=student-summary&studentId=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Daily Attendance
```bash
curl -X GET "http://localhost:3000/api/biometric-attendance?action=daily-attendance&date=2024-01-15" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Step 5: Test Configuration

#### Get Configuration
```bash
curl -X GET "http://localhost:3000/api/biometric-attendance?action=config" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Update Configuration
```bash
curl -X PUT "http://localhost:3000/api/biometric-attendance?action=config" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "lateThresholdMinutes": 20,
    "earlyDepartureThresholdMinutes": 45,
    "checkInDeduplicationMinutes": 30,
    "checkOutDeduplicationMinutes": 30,
    "isActive": true
  }'
```

## Expected Responses

### Successful Device Creation
```json
{
  "success": true,
  "message": "Device created successfully",
  "data": {
    "id": 1,
    "deviceId": "DEVICE001",
    "name": "Main Gate Device",
    "location": "Main Gate",
    "isActive": true
  }
}
```

### Successful Data Submission
```json
{
  "success": true,
  "message": "Biometric data received successfully",
  "processedCount": 1
}
```

### Successful Attendance Processing
```json
{
  "success": true,
  "processedCount": 1,
  "message": "Processed 1 attendance records"
}
```

## Troubleshooting

### Common Issues

1. **Authentication Error (401)**
   - Ensure you have a valid authentication token
   - Check if the token is properly formatted in the Authorization header

2. **Database Connection Error**
   - Ensure your database is running
   - Check if all migrations have been executed

3. **Missing Data Error**
   - Ensure you have sample students and classes in the database
   - Run the sample data migration if needed

4. **Validation Error (400)**
   - Check the request body format
   - Ensure all required fields are provided

### Debug Steps

1. **Check Server Logs**
   ```bash
   # Monitor server logs for errors
   npm run dev
   ```

2. **Check Database**
   ```sql
   -- Check if tables exist
   SHOW TABLES LIKE '%biometric%';
   
   -- Check if data exists
   SELECT * FROM BiometricDevice;
   SELECT * FROM StudentBiometricRegistration;
   ```

3. **Test Database Connection**
   ```bash
   # Test database connection
   npm run migrate
   ```

## Advanced Testing Scenarios

### Test Multiple Check-ins
```bash
# Submit multiple check-ins within deduplication window
curl -X POST "http://localhost:3000/api/biometric-attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "data": [
      {
        "studentId": "1",
        "status": 1,
        "timestamp": "2024-01-15T08:30:00.000Z"
      },
      {
        "studentId": "1",
        "status": 1,
        "timestamp": "2024-01-15T08:32:00.000Z"
      }
    ]
  }'
```

### Test Late Arrival
```bash
# Submit check-in after shift start time
curl -X POST "http://localhost:3000/api/biometric-attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "data": [
      {
        "studentId": "1",
        "status": 1,
        "timestamp": "2024-01-15T08:45:00.000Z"
      }
    ]
  }'
```

### Test Early Departure
```bash
# Submit check-out before shift end time
curl -X POST "http://localhost:3000/api/biometric-attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "data": [
      {
        "studentId": "1",
        "status": 0,
        "timestamp": "2024-01-15T15:30:00.000Z"
      }
    ]
  }'
```

## Performance Testing

### Load Testing with Multiple Records
```bash
# Submit multiple records at once
curl -X POST "http://localhost:3000/api/biometric-attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "deviceId": "DEVICE001",
    "data": [
      {"studentId": "1", "status": 1, "timestamp": "2024-01-15T08:30:00.000Z"},
      {"studentId": "2", "status": 1, "timestamp": "2024-01-15T08:31:00.000Z"},
      {"studentId": "3", "status": 1, "timestamp": "2024-01-15T08:32:00.000Z"},
      {"studentId": "4", "status": 1, "timestamp": "2024-01-15T08:33:00.000Z"},
      {"studentId": "5", "status": 1, "timestamp": "2024-01-15T08:34:00.000Z"}
    ]
  }'
```

## Security Testing

### Test Unauthorized Access
```bash
# Test without authentication token
curl -X GET "http://localhost:3000/api/biometric-devices"
```

### Test Invalid Token
```bash
# Test with invalid token
curl -X GET "http://localhost:3000/api/biometric-devices" \
  -H "Authorization: Bearer invalid-token"
```

## Conclusion

This testing guide covers all major aspects of the Biometric Attendance API. Use the provided scripts and examples to thoroughly test the system before deploying to production.

For additional support or questions, refer to the main documentation or contact the development team. 