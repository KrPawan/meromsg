import BaseService from "./base.service";

class BiometricAttendanceService extends BaseService {
    
    // Device Management
    async getAllDevicesAsync() {
        return await this.getAsync('/api/biometric-devices');
    }

    async getDeviceByIdAsync(deviceId) {
        return await this.getAsync(`/api/biometric-devices/${deviceId}`);
    }

    async createDeviceAsync(device) {
        return await this.postAsync('/api/biometric-devices', device);
    }

    async updateDeviceAsync(deviceId, device) {
        return await this.putAsync(`/api/biometric-devices/${deviceId}`, device);
    }

    async deleteDeviceAsync(deviceId) {
        return await this.deleteAsync(`/api/biometric-devices/${deviceId}`);
    }

    // Student Biometric Registration
    async registerStudentBiometricAsync(registration) {
        return await this.postAsync('/api/student-biometric-registration', registration);
    }

    async getStudentBiometricRegistrationAsync(studentId) {
        return await this.getAsync(`/api/student-biometric-registration?studentId=${studentId}`);
    }

    async getAllRegistrationsAsync() {
        // Add timestamp to prevent caching
        const url = `/api/student-biometric-registration?_t=${Date.now()}`;
        return await this.getAsync(url);
    }

    async updateStudentBiometricRegistrationAsync(id, registration) {
        // Add timestamp to prevent caching
        const url = `/api/student-biometric-registration/${id}?_t=${Date.now()}`;
        return await this.putAsync(url, registration);
    }

    async deleteStudentBiometricRegistrationAsync(id) {
        return await this.deleteAsync(`/api/student-biometric-registration/${id}`);
    }

    // Attendance Processing
    async processAttendanceAsync() {
        return await this.getAsync('/api/biometric-attendance?action=process');
    }

    // Reports and Analytics
    async getStudentAttendanceSummaryAsync(studentId, startDate, endDate) {
        return await this.getAsync(`/api/biometric-attendance?action=student-summary&studentId=${studentId}&startDate=${startDate}&endDate=${endDate}`);
    }

    async getDailyAttendanceReportAsync(date) {
        return await this.getAsync(`/api/biometric-attendance?action=daily-report&date=${date}`);
    }

    async getClassAttendanceByDateAsync(classId, date) {
        return await this.getAsync(`/api/biometric-attendance?action=class-attendance&classId=${classId}&date=${date}`);
    }

    async getAttendanceSummaryByClassAsync(classId, startDate, endDate) {
        return await this.getAsync(`/api/biometric-attendance?action=class-summary&classId=${classId}&startDate=${startDate}&endDate=${endDate}`);
    }

    // Configuration
    async getAttendanceConfigAsync() {
        return await this.getAsync('/api/biometric-attendance?action=config');
    }

    async updateAttendanceConfigAsync(config) {
        return await this.putAsync('/api/biometric-attendance?action=config', config);
    }

    // Manual Attendance Management
    async getStudentAttendanceAsync(studentId, date) {
        return await this.getAsync(`/api/student-attendance?studentId=${studentId}&date=${date}`);
    }

    async saveStudentAttendanceAsync(attendance) {
        return await this.postAsync('/api/student-attendance', attendance);
    }

    async updateStudentAttendanceAsync(studentId, date, attendance) {
        return await this.putAsync(`/api/student-attendance?studentId=${studentId}&date=${date}`, attendance);
    }

    async getStudentAttendanceByDateRangeAsync(studentId, startDate, endDate) {
        return await this.getAsync(`/api/student-attendance?studentId=${studentId}&startDate=${startDate}&endDate=${endDate}`);
    }

    // Biometric Device Data Submission (for testing)
    async submitBiometricDataAsync(deviceId, data) {
        return await this.postAsync('/api/biometric-attendance', {
            deviceId,
            data
        });
    }
}

export default BiometricAttendanceService = new BiometricAttendanceService(); 