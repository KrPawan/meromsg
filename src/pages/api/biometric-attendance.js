import { withAuthMiddleware } from "@/lib/auth-middleware";
import BiometricAttendanceService from "../../../server/services/biometric-attendance.service";

const handler = async (req, res, token) => {
    const biometricAttendanceService = new BiometricAttendanceService(token);

    switch (req.method) {
        case 'POST': {
            try {
                // Handle biometric data from ZKTeco device
                const { deviceId, data } = req.body;
                
                if (!deviceId || !data || !Array.isArray(data)) {
                    return res.status(400).json({ 
                        error: 'Invalid request format. Expected deviceId and data array.' 
                    });
                }

                // Process the biometric data
                const result = await biometricAttendanceService.processBiometricDataAsync({
                    deviceId,
                    data
                });

                return res.status(200).json(result);

            } catch (error) {
                console.error('Error processing biometric attendance:', error);
                return res.status(500).json({ 
                    error: 'Failed to process biometric attendance data',
                    details: error.message 
                });
            }
        }

        case 'GET': {
            try {
                const { action, studentId, classId, date, startDate, endDate } = req.query;

                switch (action) {
                    case 'process':
                        // Process unprocessed attendance logs
                        const result = await biometricAttendanceService.processAttendanceAsync();
                        return res.status(200).json(result);

                    case 'student-summary':
                        if (!studentId || !startDate || !endDate) {
                            return res.status(400).json({ error: 'Missing required parameters' });
                        }
                        const summary = await biometricAttendanceService.getStudentAttendanceSummaryAsync(
                            studentId, startDate, endDate
                        );
                        return res.status(200).json(summary);

                    case 'daily-report':
                        if (!date) {
                            return res.status(400).json({ error: 'Missing date parameter' });
                        }
                        const dailyReport = await biometricAttendanceService.getDailyAttendanceReportAsync(date);
                        return res.status(200).json(dailyReport);

                    case 'class-attendance':
                        if (!classId || !date) {
                            return res.status(400).json({ error: 'Missing required parameters' });
                        }
                        const classAttendance = await biometricAttendanceService.getClassAttendanceByDateAsync(
                            classId, date
                        );
                        return res.status(200).json(classAttendance);

                    case 'class-summary':
                        if (!classId || !startDate || !endDate) {
                            return res.status(400).json({ error: 'Missing required parameters' });
                        }
                        const classSummary = await biometricAttendanceService.getAttendanceSummaryByClassAsync(
                            classId, startDate, endDate
                        );
                        return res.status(200).json(classSummary);

                    case 'config':
                        const config = await biometricAttendanceService.getAttendanceConfigAsync();
                        return res.status(200).json(config);

                    default:
                        return res.status(400).json({ error: 'Invalid action parameter' });
                }

            } catch (error) {
                console.error('Error in biometric attendance GET:', error);
                return res.status(500).json({ 
                    error: 'Failed to retrieve biometric attendance data',
                    details: error.message 
                });
            }
        }

        case 'PUT': {
            try {
                const { action } = req.query;

                switch (action) {
                    case 'config':
                        const config = await biometricAttendanceService.updateAttendanceConfigAsync(req.body);
                        return res.status(200).json(config);

                    default:
                        return res.status(400).json({ error: 'Invalid action parameter' });
                }

            } catch (error) {
                console.error('Error in biometric attendance PUT:', error);
                return res.status(500).json({ 
                    error: 'Failed to update biometric attendance data',
                    details: error.message 
                });
            }
        }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 