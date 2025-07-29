import BiometricAttendanceRepository from "../repository/biometric-attendance.repository";

export default class BiometricAttendanceService {
    constructor(user) {
        this.repository = new BiometricAttendanceRepository(user);
        this.user = user;
    }

    // Device Management
    async getAllDevicesAsync() {
        return await this.repository.getAllDevicesAsync();
    }

    async getDeviceByIdAsync(deviceId) {
        return await this.repository.getDeviceByIdAsync(deviceId);
    }

    async createDeviceAsync(device) {
        device.tenantId = this.user.tenantId;
        device.createdBy = this.user.id;
        return await this.repository.createDeviceAsync(device);
    }

    async updateDeviceAsync(deviceId, device) {
        device.updatedBy = this.user.id;
        device.updatedOn = new Date();
        return await this.repository.updateDeviceAsync(deviceId, device);
    }

    async deleteDeviceAsync(deviceId) {
        return await this.repository.deleteDeviceAsync(deviceId);
    }

    // Student Biometric Registration
    async registerStudentBiometricAsync(registration) {
        registration.tenantId = this.user.tenantId;
        registration.createdBy = this.user.id;
        registration.registrationDate = new Date().toISOString().split('T')[0];
        return await this.repository.registerStudentBiometricAsync(registration);
    }

    async getStudentBiometricRegistrationAsync(studentId) {
        return await this.repository.getStudentBiometricRegistrationAsync(studentId);
    }

    async getAllRegistrationsAsync() {
        return await this.repository.getAllRegistrationsAsync();
    }

    async getBiometricRegistrationByBiometricIdAsync(biometricId) {
        return await this.repository.getBiometricRegistrationByBiometricIdAsync(biometricId);
    }

    async updateStudentBiometricRegistrationAsync(id, registration) {
        registration.updatedBy = this.user.id;
        registration.updatedOn = new Date();
        
        const result = await this.repository.updateStudentBiometricRegistrationAsync(id, registration);
        
        return result;
    }

    async deleteStudentBiometricRegistrationAsync(id) {
        return await this.repository.deleteStudentBiometricRegistrationAsync(id);
    }

    // Biometric Data Processing
    async processBiometricDataAsync(deviceData) {
        try {
            const { deviceId, data } = deviceData;
            
            // Validate device using bypass method
            const device = await this.repository.getDeviceByIdForAuthAsync(deviceId);
            if (!device || !device.isActive) {
                throw new Error(`Device ${deviceId} not found or inactive`);
            }



            // Process each attendance record
            const processedLogs = [];
            for (const record of data) {
                const log = await this.processAttendanceRecordAsync(deviceId, record);
                if (log) {
                    processedLogs.push(log);
                }
            }

            // Save all logs
            if (processedLogs.length > 0) {
                await this.repository.saveBiometricAttendanceLogsAsync(processedLogs);
            }

            // Update device last sync time using bypass method
            try {
                await this.repository.updateDeviceForAuthAsync(deviceId, { lastSyncTime: new Date() });
            } catch (error) {
                console.warn('Failed to update device last sync time:', error.message);
                // Continue processing even if device update fails
            }

            return {
                success: true,
                processedCount: processedLogs.length,
                message: `Processed ${processedLogs.length} attendance records`
            };

        } catch (error) {
            console.error('Error processing biometric data:', error);
            throw error;
        }
    }

    async processAttendanceRecordAsync(deviceId, record) {
        try {
            const { student_id, status, timestamp } = record;
            
            // Find student by biometric ID using bypass method
            const registration = await this.repository.getBiometricRegistrationByBiometricIdForAuthAsync(student_id);
            if (!registration) {
                console.warn(`No registration found for biometric ID: ${student_id}`);
                return null;
            }

            // Create attendance log
            const log = {
                tenantId: this.user.tenantId,
                deviceId,
                biometricId: student_id,
                studentId: registration.studentId,
                timestamp: new Date(timestamp),
                status: parseInt(status), // 0=CheckOut, 1=CheckIn
                rawData: JSON.stringify(record),
                processed: false,
                createdOn: new Date()
            };

            return log;

        } catch (error) {
            console.error('Error processing attendance record:', error);
            return null;
        }
    }

    // Attendance Processing with Business Logic
    async processAttendanceAsync() {
        try {
            // Get unprocessed logs without tenant filtering
            const unprocessedLogs = await this.repository.getUnprocessedLogsForProcessingAsync();
            let config = await this.repository.getAttendanceConfigAsync();
            
            if (!config) {
                // Create default configuration if none exists
                config = {
                    tenantId: this.user.tenantId,
                    lateThresholdMinutes: 15,
                    earlyDepartureThresholdMinutes: 30,
                    checkInDeduplicationMinutes: 30,
                    checkOutDeduplicationMinutes: 30,
                    isActive: true,
                    createdBy: this.user.id,
                    createdOn: new Date()
                };
                
                await this.repository.updateAttendanceConfigAsync(config);
            }

            let processedCount = 0;
            for (const log of unprocessedLogs) {
                await this.processStudentAttendanceAsync(log, config);
                await this.repository.markLogAsProcessedForProcessingAsync(log.id);
                processedCount++;
            }

            return {
                success: true,
                processedCount,
                message: `Processed ${processedCount} attendance records`
            };

        } catch (error) {
            console.error('Error processing attendance:', error);
            throw error;
        }
    }

    async processStudentAttendanceAsync(log, config) {
        try {
            const { studentId, timestamp, status } = log;
            
            // Ensure timestamp is a Date object
            let timestampDate;
            try {
                timestampDate = timestamp instanceof Date ? timestamp : new Date(timestamp);
                if (isNaN(timestampDate.getTime())) {
                    throw new Error('Invalid timestamp');
                }
            } catch (error) {
                console.error('Invalid timestamp:', timestamp, error);
                return;
            }
            
            const date = timestampDate.toISOString().split('T')[0];
            const time = timestampDate.toTimeString().split(' ')[0];

            // Get student class info without tenant filtering
            const classInfo = await this.repository.getStudentClassInfoForProcessingAsync(studentId);
            if (!classInfo || classInfo.length === 0) {
                console.warn(`No class info found for student ${studentId}`);
                return;
            }

            const studentClass = classInfo[0];

            // Get student shift info
            const shiftInfo = await this.repository.getStudentShiftInfoAsync(studentId, date);
            const shiftStartTime = shiftInfo?.overrideStartTime || shiftInfo?.startTime || '08:00:00';
            const shiftEndTime = shiftInfo?.overrideEndTime || shiftInfo?.endTime || '16:00:00';

            // Get existing attendance record without tenant filtering
            let attendance = await this.repository.getStudentAttendanceForProcessingAsync(studentId, date);
            
            if (!attendance) {
                // Create new attendance record
                attendance = {
                    tenantId: log.tenantId, // Use the tenant ID from the log
                    studentId,
                    classId: studentClass.classId,
                    sectionId: studentClass.sectionId,
                    date,
                    firstCheckIn: null,
                    lastCheckOut: null,
                    totalCheckIns: 0,
                    totalCheckOuts: 0,
                    isLate: false,
                    isEarly: false,
                    lateMinutes: 0,
                    earlyMinutes: 0,
                    status: 'present',
                    remarks: null,
                    biometricLogIds: [],
                    createdBy: this.user.id,
                    createdOn: new Date()
                };
            }

            // Update attendance based on check-in/check-out
            if (status === 1) { // Check-in
                attendance = this.processCheckIn(attendance, time, shiftStartTime, config);
            } else if (status === 0) { // Check-out
                attendance = this.processCheckOut(attendance, time, shiftEndTime, config);
            }

            // Add log ID to biometricLogIds (handle both string and array)
            let biometricLogIds = [];
            if (attendance.biometricLogIds) {
                if (typeof attendance.biometricLogIds === 'string') {
                    try {
                        biometricLogIds = JSON.parse(attendance.biometricLogIds);
                        // Ensure it's an array after parsing
                        if (!Array.isArray(biometricLogIds)) {
                            biometricLogIds = [biometricLogIds];
                        }
                    } catch (error) {
                        biometricLogIds = [attendance.biometricLogIds];
                    }
                } else if (Array.isArray(attendance.biometricLogIds)) {
                    biometricLogIds = [...attendance.biometricLogIds];
                } else {
                    // If it's not a string or array, make it an array
                    biometricLogIds = [attendance.biometricLogIds];
                }
            }
            
            // Ensure biometricLogIds is always an array
            if (!Array.isArray(biometricLogIds)) {
                biometricLogIds = [];
            }
            
            if (!biometricLogIds.includes(log.id)) {
                biometricLogIds.push(log.id);
            }
            attendance.biometricLogIds = JSON.stringify(biometricLogIds);

            // Save or update attendance without tenant filtering
            if (attendance.id) {
                attendance.updatedBy = this.user.id;
                attendance.updatedOn = new Date();
                await this.repository.updateStudentAttendanceForProcessingAsync(studentId, date, attendance);
            } else {
                await this.repository.saveStudentAttendanceForProcessingAsync(attendance);
            }

        } catch (error) {
            console.error('Error processing student attendance:', error);
            throw error;
        }
    }

    processCheckIn(attendance, checkInTime, shiftStartTime, config) {
        const checkInMinutes = this.timeToMinutes(checkInTime);
        const shiftStartMinutes = this.timeToMinutes(shiftStartTime);
        
        // Check if this is a valid check-in (not within deduplication period)
        if (attendance.firstCheckIn) {
            const firstCheckInMinutes = this.timeToMinutes(attendance.firstCheckIn);
            const timeDiff = Math.abs(checkInMinutes - firstCheckInMinutes);
            
            if (timeDiff < config.checkInDeduplicationMinutes) {
                // Within deduplication period, ignore
                return attendance;
            }
        }

        // Update check-in information
        if (!attendance.firstCheckIn) {
            attendance.firstCheckIn = checkInTime;
            
            // Check if late
            if (checkInMinutes > shiftStartMinutes + config.lateThresholdMinutes) {
                attendance.isLate = true;
                attendance.lateMinutes = checkInMinutes - shiftStartMinutes;
                attendance.status = 'late';
            }
        }

        attendance.totalCheckIns++;
        return attendance;
    }

    processCheckOut(attendance, checkOutTime, shiftEndTime, config) {
        const checkOutMinutes = this.timeToMinutes(checkOutTime);
        const shiftEndMinutes = this.timeToMinutes(shiftEndTime);
        
        // Check if this is a valid check-out (not within deduplication period)
        if (attendance.lastCheckOut) {
            const lastCheckOutMinutes = this.timeToMinutes(attendance.lastCheckOut);
            const timeDiff = Math.abs(checkOutMinutes - lastCheckOutMinutes);
            
            if (timeDiff < config.checkOutDeduplicationMinutes) {
                // Within deduplication period, ignore
                return attendance;
            }
        }

        // Update check-out information
        attendance.lastCheckOut = checkOutTime;
        
        // Check if early departure
        if (checkOutMinutes < shiftEndMinutes - config.earlyDepartureThresholdMinutes) {
            attendance.isEarly = true;
            attendance.earlyMinutes = shiftEndMinutes - checkOutMinutes;
            
            // Update status if it was late, now it's half-day
            if (attendance.status === 'late') {
                attendance.status = 'half-day';
            }
        }

        attendance.totalCheckOuts++;
        return attendance;
    }

    timeToMinutes(timeString) {
        const [hours, minutes] = timeString.split(':').map(Number);
        return hours * 60 + minutes;
    }

    // Reports and Analytics
    async getStudentAttendanceSummaryAsync(studentId, startDate, endDate) {
        return await this.repository.getStudentAttendanceSummaryAsync(studentId, startDate, endDate);
    }

    async getDailyAttendanceReportAsync(date) {
        return await this.repository.getDailyAttendanceReportAsync(date);
    }

    async getClassAttendanceByDateAsync(classId, date) {
        return await this.repository.getClassAttendanceByDateAsync(classId, date);
    }

    async getAttendanceSummaryByClassAsync(classId, startDate, endDate) {
        return await this.repository.getAttendanceSummaryByClassAsync(classId, startDate, endDate);
    }

    // Configuration
    async getAttendanceConfigAsync() {
        return await this.repository.getAttendanceConfigAsync();
    }

    async updateAttendanceConfigAsync(config) {
        config.updatedBy = this.user.id;
        config.updatedOn = new Date();
        return await this.repository.updateAttendanceConfigAsync(config);
    }
} 