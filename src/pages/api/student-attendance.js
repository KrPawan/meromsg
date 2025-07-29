import { withAuthMiddleware } from "@/lib/auth-middleware";
import BiometricAttendanceService from "../../../server/services/biometric-attendance.service";

const handler = async (req, res, token) => {
    const biometricAttendanceService = new BiometricAttendanceService(token);
    const { studentId, date, startDate, endDate } = req.query;

    switch (req.method) {
        case 'GET': {
            try {
                if (studentId && date) {
                    const attendance = await biometricAttendanceService.getStudentAttendanceAsync(studentId, date);
                    return res.status(200).json(attendance);
                } else if (studentId && startDate && endDate) {
                    const attendance = await biometricAttendanceService.getStudentAttendanceByDateRangeAsync(studentId, startDate, endDate);
                    return res.status(200).json(attendance);
                } else {
                    return res.status(400).json({ error: 'Missing required parameters' });
                }
            } catch (error) {
                console.error('Error getting student attendance:', error);
                return res.status(500).json({ 
                    error: 'Failed to retrieve student attendance',
                    details: error.message 
                });
            }
        }

        case 'POST': {
            try {
                const attendance = await biometricAttendanceService.saveStudentAttendanceAsync(req.body);
                return res.status(201).json(attendance);
            } catch (error) {
                console.error('Error creating student attendance:', error);
                return res.status(500).json({ 
                    error: 'Failed to create student attendance',
                    details: error.message 
                });
            }
        }

        case 'PUT': {
            try {
                if (!studentId || !date) {
                    return res.status(400).json({ error: 'Missing studentId and date parameters' });
                }
                const attendance = await biometricAttendanceService.updateStudentAttendanceAsync(studentId, date, req.body);
                return res.status(200).json(attendance);
            } catch (error) {
                console.error('Error updating student attendance:', error);
                return res.status(500).json({ 
                    error: 'Failed to update student attendance',
                    details: error.message 
                });
            }
        }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 