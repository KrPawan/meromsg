import { withAuthMiddleware } from "@/lib/auth-middleware";
import BiometricAttendanceService from "../../../../server/services/biometric-attendance.service";

const handler = async (req, res, token) => {
    const biometricAttendanceService = new BiometricAttendanceService(token);
    const { id } = req.query; // This will be the path parameter

    switch (req.method) {
        case 'GET': {
            try {
                // Add cache control headers to prevent 304 responses
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                
                const registration = await biometricAttendanceService.getStudentBiometricRegistrationAsync(id);
                if (!registration) {
                    return res.status(404).json({ error: 'Registration not found' });
                }
                return res.status(200).json(registration);
            } catch (error) {
                console.error('Error getting student biometric registration:', error);
                return res.status(500).json({ 
                    error: 'Failed to retrieve student biometric registration',
                    details: error.message 
                });
            }
        }

        case 'PUT': {
            try {
                // Add cache control headers to prevent 304 responses
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                
                const registration = await biometricAttendanceService.updateStudentBiometricRegistrationAsync(id, req.body);
                return res.status(200).json(registration);
            } catch (error) {
                console.error('Error updating student biometric registration:', error);
                return res.status(500).json({ 
                    error: 'Failed to update student biometric registration',
                    details: error.message 
                });
            }
        }

        case 'DELETE': {
            try {
                await biometricAttendanceService.deleteStudentBiometricRegistrationAsync(id);
                return res.status(200).json({ message: 'Student biometric registration deleted successfully' });
            } catch (error) {
                console.error('Error deleting student biometric registration:', error);
                return res.status(500).json({ 
                    error: 'Failed to delete student biometric registration',
                    details: error.message 
                });
            }
        }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 