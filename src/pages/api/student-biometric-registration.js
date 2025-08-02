import { withAuthMiddleware } from "@/lib/auth-middleware";
import BiometricAttendanceService from "../../../server/services/biometric-attendance.service";

const handler = async (req, res, token) => {
    const biometricAttendanceService = new BiometricAttendanceService(token);
    const { studentId } = req.query;

    switch (req.method) {
        case 'GET': {
            try {
                // Add cache control headers to prevent 304 responses
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                
                if (studentId) {
                    const registrations = await biometricAttendanceService.getStudentBiometricRegistrationAsync(studentId);
                    return res.status(200).json(registrations);
                } else {
                    // Get all registrations
                    const registrations = await biometricAttendanceService.getAllRegistrationsAsync();
                    return res.status(200).json(registrations);
                }
            } catch (error) {
                console.error('Error getting student biometric registration:', error);
                return res.status(500).json({ 
                    error: 'Failed to retrieve student biometric registration',
                    details: error.message 
                });
            }
        }

        case 'POST': {
            try {
                // Add cache control headers to prevent 304 responses
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                
                const registration = await biometricAttendanceService.registerStudentBiometricAsync(req.body);
                return res.status(201).json(registration);
            } catch (error) {
                console.error('Error creating student biometric registration:', error);
                return res.status(500).json({ 
                    error: 'Failed to create student biometric registration',
                    details: error.message 
                });
            }
        }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 